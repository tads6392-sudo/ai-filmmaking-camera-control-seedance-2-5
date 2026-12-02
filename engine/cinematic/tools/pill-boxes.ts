// The --boxes stand-ins' screen boxes without a render: where every striped pill (body, head, eye-dot), every
// prop actor and every named part (a tape ring, a held stick, an arms bar) lands in %W/%H of the shot's own
// camera at the times asked, with its depth from the lens. The framing pass (frame-check.ts) measures the
// MANNEQUIN; this predicts the pill that is fitted to the rig's POSE, so a follower placed inside its
// partner's pill, a body the frame edge cuts, or a head that leaves the top are seen before a still is rendered.
//   tools/pill-boxes.sh <piece> [t,t,...] [--parts <regex>] [--json]
// Verdicts (exit 1 on any HIDDEN) are measured by OCCLUSION, not by boxes: a 12x12 grid of rays (three.js
// Raycaster) through the part's screen box, each answered by the first mesh it hits among the stand-ins' bodies
// and heads and the part itself:
//   HIDDEN <name>: the stripes are hit first at >= 90 % of the sampled points — it does not render (a stick
//           stepped along its holder's heading into the partner of a two-profile shot);
//   OVER   <name>: the stripes win 10-90 % — partly covered;
//   CLEAR  <name>: the part is hit first at >= 90 % of the points — it shows, and shows only as well as its
//           contrast against both stripe classes: prove it on the delivered frame
//           (packages/pill-previs/tools/crop_gate.py --prop / --head). A ring 5 mm proud of a head is CLEAR here
//           and can still read as a highlight on the frame; the crop decides.
// The boxes are the stand-ins' world bounding boxes projected through the same camera the renderer uses
// (camera.ts realCam + place), so a predicted pill box matches pv-pill-extent's measured box on the delivered
// frame to within the stripes' antialiasing; the dot is the stand-in's disc, seen face-on or edge-on.
import * as THREE from "three";
import { loadRigNode } from "./rig-node";
await loadRigNode();
import { PIECES } from "../src/pieces";
import { realCam, place } from "../src/camera";
import { StandIns } from "../src/standins";

type Person = { root: THREE.Object3D; spec: { tint: string; label?: string }; rig?: unknown; prop?: THREE.Object3D; id?: string };

const argv = process.argv.slice(2);
const flag = (name: string, dflt: string) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const id = argv[0];
const times = (argv[1] && !argv[1].startsWith("--") ? argv[1] : "0").split(",").map(Number);   // <piece> t,t,... [--parts re] [--json]
const partRe = new RegExp(flag("--parts", "tape|stick|arms|bar|keys|bundle"), "i");
const asJson = argv.includes("--json");
const piece = PIECES[id];
if (!piece) throw new Error(`no piece ${id} (registered ids: ${Object.keys(PIECES).join(", ")})`);

const cam = new THREE.PerspectiveCamera();
const fmt = (v: number) => v.toFixed(1);
type Box = { x0: number; x1: number; y0: number; y1: number; depth: number; front: number };
/** the world AABB of o projected through the camera: screen box in %W/%H (y from the top), the mean view depth of
 *  its corners, and its FRONT — the nearest corner's view depth, the surface a lens sees first. For a stand-in
 *  body the AABB's front face is the capsule's front surface; for a ring round a head it is the ring's own front. */
const box = (o: THREE.Object3D): Box => {
  const bb = new THREE.Box3().setFromObject(o);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, depth = 0, front = Infinity;
  for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
    const q = new THREE.Vector3(x, y, z);
    const p = q.clone().project(cam);
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    const d = -q.applyMatrix4(cam.matrixWorldInverse).z;   // view depth: positive in front of the lens
    depth += d; front = Math.min(front, d);
  }
  return { x0: (x0 + 1) * 50, x1: (x1 + 1) * 50, y0: (1 - y1) * 50, y1: (1 - y0) * 50, depth: depth / 8, front };
};
const str = (b: Box) => `x ${fmt(b.x0)}..${fmt(b.x1)} %W  y ${fmt(b.y0)}..${fmt(b.y1)} %H  front ${b.front.toFixed(2)} m`;
const inside = (a: Box, b: Box, tol = 1) => a.x0 >= b.x0 - tol && a.x1 <= b.x1 + tol && a.y0 >= b.y0 - tol && a.y1 <= b.y1 + tol;
const meshesOf = (o: THREE.Object3D) => { const m: THREE.Mesh[] = []; o.traverse((c) => { if ((c as THREE.Mesh).isMesh) m.push(c as THREE.Mesh); }); return m; };
const raycaster = new THREE.Raycaster();
/** the share of a 12x12 grid of rays through the screen box on which the part is the first thing hit, against
 *  the pills' bodies and heads (three.js Raycaster, the renderer's own intersection test): 1 = nothing covers
 *  it, 0 = the stripes are in front of all of it. Points outside the frame are not sampled. */
const visibleShare = (b: Box, part: THREE.Mesh[], pills: THREE.Mesh[]): number => {
  let hit = 0, seen = 0;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) {
    const ndc = new THREE.Vector2((b.x0 + (b.x1 - b.x0) * (i + 0.5) / 12) / 50 - 1, 1 - (b.y0 + (b.y1 - b.y0) * (j + 0.5) / 12) / 50);
    if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) continue;
    raycaster.setFromCamera(ndc, cam);
    const hits = raycaster.intersectObjects([...pills, ...part], false);
    if (!hits.length) continue;
    seen++;
    if (part.includes(hits[0].object as THREE.Mesh)) hit++;
  }
  return seen ? hit / seen : 0;
};

let hidden = 0;
const out: Record<string, unknown>[] = [];
for (const t of times) {
  const w = piece.makeWorld({}) as any;
  const shot = piece.shotAt(t);
  const rc = realCam(shot, t, piece.fps);
  (w as { setCamera?: (p: THREE.Vector3, q: THREE.Vector3) => void }).setCamera?.(rc.cam.pos, rc.cam.target);
  w.update(t, shot.shadow(t));
  place(cam, rc.cam);
  w.scene.updateMatrixWorld(true);
  const acts = [...w.actors.entries()] as [string, Person][];
  const people = acts.filter(([, a]) => a.rig);
  const before = new Set<THREE.Object3D>(w.scene.children);
  const si = new StandIns(w.scene);
  si.show(people.map(([aid, a]) => ({ ...a, id: aid })) as any);
  si.clearAround(cam.position);
  w.scene.updateMatrixWorld(true);
  const groups = (w.scene.children as THREE.Object3D[]).filter((o) => !before.has(o));
  const lines: string[] = [];
  const pills: { id: string; part: string; box: Box }[] = [];
  const pillMeshes: THREE.Mesh[] = [];
  const rec: Record<string, unknown> = { piece: id, t, cam: rc.cam.pos.toArray().map((v) => +v.toFixed(3)), mm: rc.cam.mm, pills: [], others: [], verdicts: [] };
  groups.forEach((g, i) => {
    if (!g.visible) { lines.push(`  pill ${people[i]?.[0] ?? i}  (hidden: the camera sits inside it)`); return; }
    const pid = people[i]?.[0] ?? String(i);
    const body = box(g.children[0]), head = box(g.children[1]), dot = box(g.children[2]);
    pills.push({ id: pid, part: "body", box: body }, { id: pid, part: "head", box: head });
    pillMeshes.push(g.children[0] as THREE.Mesh, g.children[1] as THREE.Mesh);
    const edge = body.x0 < 3 || body.x1 > 97 ? `  EDGE (<3 %W from a side edge)` : "";
    lines.push(`  pill ${pid.padEnd(6)} body ${str(body)}${edge}`);
    lines.push(`        head ${str(head)}`);
    lines.push(`        dot  ${str(dot)}`);
    (rec.pills as unknown[]).push({ id: pid, body, head, dot });
  });
  const others: { name: string; obj: THREE.Object3D; box: Box }[] = [];
  for (const [aid, a] of acts) if (a.prop) others.push({ name: `prop ${aid}`, obj: a.root, box: box(a.root) });
  for (const [name, o] of w.parts) if (partRe.test(name)) others.push({ name: `part ${name}`, obj: o, box: box(o) });
  for (const o of others) {
    const share = visibleShare(o.box, meshesOf(o.obj), pillMeshes);
    const verdict = share >= 0.9 ? "CLEAR" : share <= 0.1 ? "HIDDEN" : "OVER";
    if (verdict === "HIDDEN") hidden++;
    const host = pills.find((p) => inside(o.box, p.box));
    const note = verdict === "HIDDEN"
      ? `HIDDEN ${o.name}: the stand-ins' stripes are hit first on ${(100 - share * 100).toFixed(0)} % of the rays through its box${host ? ` (it lies inside pill ${host.id}'s ${host.part})` : ""} — it does not render`
      : `${verdict} ${o.name}: first hit on ${(share * 100).toFixed(0)} % of the rays${verdict === "OVER" ? " (partly covered by the stripes)" : ""} — it shows only as well as it contrasts with both stripe classes: crop it on the delivered frame`;
    lines.push(`  ${o.name.padEnd(18)} ${str(o.box)}  -> ${verdict} (${(share * 100).toFixed(0)} % visible)`);
    lines.push(`        ${note}`);
    (rec.others as unknown[]).push({ name: o.name, ...o.box, visible: share, verdict });
    (rec.verdicts as string[]).push(note);
  }
  out.push(rec);
  if (!asJson) {
    console.log(`${id} t=${t.toFixed(3)}  cam (${rc.cam.pos.x.toFixed(2)}, ${rc.cam.pos.y.toFixed(2)}, ${rc.cam.pos.z.toFixed(2)})  ${rc.cam.mm} mm`);
    console.log(lines.join("\n"));
  }
  si.hide();
}
if (asJson) console.log(JSON.stringify(out));
process.exit(hidden ? 1 : 0);
