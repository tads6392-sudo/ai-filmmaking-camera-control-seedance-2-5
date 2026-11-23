// THE DNA TEST: a 40 s vertical micro-drama previs, split into two reference pieces.
// DNA01 (Act A, 0-24 s): the announcement, the accusations, the DNA revelation.
// DNA02 (Act B, 0-16 s): the laughter, the final twist.
// One luxury bedroom, five characters, dialogue timed to the script; the set is a grey blockout, every person a pill.
import * as THREE from "three";
import { planner, scenePiece, type KitWorld, type SceneSpec, type ShotDef } from "../kit/stage";
import type { ActorSpec } from "../kit/actors";
import { GREY, clay } from "../kit/clay";
import { around, framed, rig } from "../kit/rigs";
import { aimFor } from "../framer";
import { ground, room, table } from "../kit/props";
import type { Piece } from "../piece";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const block = (w: number, h: number, d: number, hex: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), clay(hex, 0.92));
  m.castShadow = m.receiveShadow = true; return m;
};

// ---------------- the millionaire's bedroom (grey blockout, no colour, no ceiling detail) ----------------
function buildBedroom(w: KitWorld) {
  w.add(ground(60, 0, 40, GREY.mid));
  // the room: 9 x 8 m, 3.4 m tall, two floor-to-ceiling windows on the north wall behind the bed
  w.add(room(9, 8, 3.4, [
    { wall: "n", at: -1.9, width: 2.3, bottom: 0.3, top: 3.0 },
    { wall: "n", at: 1.9, width: 2.3, bottom: 0.3, top: 3.0 },
  ]));
  // the king bed: platform + mattress + headboard, centred at (0, -2.8); the top of the mattress is 0.55
  const bed = block(2.1, 0.5, 2.3, GREY.light); bed.position.set(0, 0.25, -2.8); w.add(bed);
  const mattress = block(2.0, 0.14, 2.2, GREY.paper); mattress.position.set(0, 0.55, -2.8); w.add(mattress);
  const head = block(2.1, 1.1, 0.16, GREY.dark); head.position.set(0, 0.8, -3.95); w.add(head);
  // bedside table (right of the bed) with the sealed envelope on it
  const bt = block(0.55, 0.6, 0.5, GREY.dark); bt.position.set(1.9, 0.3, -3.3); w.add(bt);
  const envHand = block(0.16, 0.1, 0.02, GREY.paper); envHand.position.set(0.55, 0.68, -2.2); envHand.rotation.y = 0.5; w.add(envHand, "envHand");
  const envLawyer = block(0.16, 0.1, 0.02, GREY.paper); envLawyer.position.set(1.9, 0.66, -3.1); envLawyer.rotation.y = -0.7; w.add(envLawyer, "envLawyer");
  envLawyer.visible = false;
  // heavy curtains: tall slabs flanking both windows
  for (const x of [-3.3, -0.6, 0.6, 3.3]) { const c = block(0.5, 3.0, 0.12, GREY.light); c.position.set(x, 1.5, -3.9); w.add(c); }
  // chandelier: a white ball cluster on a rod, above the foot of the bed
  const ch = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8), clay(GREY.dark, 0.9)); rod.position.y = 3.1; ch.add(rod);
  for (const [dx, dz] of [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), clay(GREY.paper, 0.6, { emissive: "#ffffff", ei: 0.35 }));
    b.position.set(dx, 2.75, dz); ch.add(b);
  }
  ch.position.set(0, 0, -1.2); w.add(ch);
  // dark wooden furniture: a long dresser on the south wall and an armchair in the corner
  const dresser = block(2.6, 0.9, 0.55, GREY.dark); dresser.position.set(-3.0, 0.45, 3.5); w.add(dresser);
  const chair = block(0.8, 1.0, 0.8, GREY.set); chair.position.set(3.6, 0.5, 2.8); chair.rotation.y = -0.7; w.add(chair);
  // the bed's mattress is the walking surface for whoever sits on it
  w.paving = (x, z) => (Math.abs(x) < 1.0 && Math.abs(z + 2.8) < 1.1 ? 0.62 : 0);
}

// the envelope moves from Richard's hand to the lawyer's table at 15.8 s (the hand-off of Scene 2)
const tickEnvelope = (w: KitWorld, t: number) => {
  const hand = w.parts.get("envHand"), lawyer = w.parts.get("envLawyer");
  if (hand && lawyer) { hand.visible = t < 15.8; lawyer.visible = t >= 15.8; }
};

const human = (id: string, name: string, tint: ActorSpec["tint"], path: ActorSpec["path"], extra: Partial<ActorSpec> = {}): ActorSpec => ({ id, name, kind: "human", tint, path, ...extra });

// RICHARD sits up in the bed, the children at the foot, the lawyer by the bedside table.
const RICHARD_PATH: ActorSpec["path"] = [{ t: 0, at: [0, -3.0] as [number, number], yaw: 0 }];
const cast = (actB = false): ActorSpec[] => {
  if (actB) {
    return [
      human("RICHARD", "Richard Harrington", "ochre", RICHARD_PATH, { acts: [{ kind: "sit", t0: -1 }, { kind: "talk", t0: 4.8, t1: 6.4 }] }),
      human("DANIEL", "Daniel Harrington", "slate", [{ t: 0, at: [-0.85, -0.3], yaw: 2.75 }], { acts: [{ kind: "talk", t0: 1.8, t1: 4.6 }], look: "MICHAEL", lookFrom: 1.5, lookTo: 3.4 }),
      human("SOPHIA", "Sophia Harrington", "rose", [{ t: 0, at: [1.7, 0.2], yaw: -2.58 }, { t: 7.0, at: [0.95, -0.4], yaw: -2.75 }, { t: 12.0, at: [0.95, -1.4], yaw: -2.9 }], { acts: [{ kind: "palm", t0: 2.4, t1: 5.6 }, { kind: "talk", t0: 8.6, t1: 11.4 }, { kind: "talk", t0: 13.0, t1: 15.7 }], look: "RICHARD", lookFrom: 9.8 }),
      human("MICHAEL", "Michael Harrington", "sage", [{ t: 0, at: [-1.55, -1.1], yaw: 2.35 }], { acts: [{ kind: "talk", t0: 2.8, t1: 5.4 }], look: "DANIEL" }),
      human("LAWYER", "Thomas Reed", "plum", [{ t: 0, at: [1.65, -2.0], yaw: -1.52 }], { acts: [{ kind: "lookDown", t0: 0, t1: 1.2 }] }),
    ];
  }
  return [
    human("RICHARD", "Richard Harrington", "ochre", RICHARD_PATH, { acts: [{ kind: "sit", t0: -1 }, { kind: "talk", t0: 2.2, t1: 5.2 }, { kind: "talk", t0: 13.8, t1: 15.4 }, { kind: "talk", t0: 20.0, t1: 20.9 }] }),
    human("DANIEL", "Daniel Harrington", "slate", [{ t: 0, at: [-0.85, -0.3], yaw: 2.75 }], { acts: [{ kind: "talk", t0: 8.6, t1: 10.6 }], look: "MICHAEL", lookFrom: 8.0, lookTo: 11.0 }),
    human("SOPHIA", "Sophia Harrington", "rose", [{ t: 0, at: [0.95, -0.4], yaw: -2.75 }], { look: "MICHAEL", lookFrom: 4.5, lookTo: 6.8 }),
    human("MICHAEL", "Michael Harrington", "sage", [{ t: 0, at: [-1.55, -1.1], yaw: 2.35 }], { acts: [{ kind: "talk", t0: 11.2, t1: 12.8 }], look: "DANIEL", lookFrom: 11.0, lookTo: 13.2 }),
    human("LAWYER", "Thomas Reed", "plum", [{ t: 0, at: [1.65, -2.0], yaw: -1.52 }], { acts: [{ kind: "lookDown", t0: 16.2, t1: 17.7 }, { kind: "talk", t0: 17.8, t1: 19.6 }, { kind: "talk", t0: 21.2, t1: 23.8 }], look: "RICHARD", lookFrom: 20.9 }),
  ];
};

const bedroom = (id: string, title: string): Omit<SceneSpec, "actors"> => ({
  id, title, sky: "interior", keyDir: [0.3, 0.7, 0.55], build: buildBedroom, tick: tickEnvelope,
  motes: { center: [0, 1.6, -1.5], size: [7, 2.8, 7], count: 150, drift: [0.03, 0.01, 0.02] },
});

// ---------------- Act A: scenes 1-3, 24 s ----------------
// 9:16 notes: the portrait frame is narrow, so group masters stack the family in depth at 24 mm from slightly above,
// and dialogue singles run long lenses (100-135 mm) so the camera keeps its distance from the face.
const actAShots = (P: ReturnType<typeof planner>): ShotDef[] => {
  const group = V(-0.1, 1.2, -2.0);
  return [
    { start: 0, end: 8, label: "24mm  WS FAMILY · PUSH TO RICHARD", rig: "DOLLY · ZOOM", subject: "RICHARD", size: "WS", stop: 4, cam: (t) => {
      const k = ramp01(t, 0.8, 7.4);
      const pos = V(0.4, 2.6, 2.6).lerp(V(0.15, 1.75, 1.3), k);
      const tgt = group.clone().lerp(P("RICHARD")(t).eye, k);
      return { pos, target: aimFor(pos, tgt, 24, [0, k * (1 / 3)]), mm: 24 };
    }, cut: "Opens on the family, sinks and pushes to Richard's face", flags: ["centre", "compound"] },
    { start: 8, end: 11, label: "135mm  CU · DANIEL ACCUSES", rig: "TRIPOD", subject: "DANIEL", size: "MCU", stop: 2, pair: ["DANIEL", "MICHAEL"], cam: (t) => framed(P("DANIEL")(t), { size: "MCU", mm: 135, deg: -18, rise: 0, at: [0, 0.42] }), cut: "CUT to Daniel examining Michael", flags: ["centre"] },
    { start: 11, end: 13.5, label: "135mm  CU · MICHAEL DEFENDS", rig: "TRIPOD", subject: "MICHAEL", size: "MCU", stop: 2, pair: ["MICHAEL", "DANIEL"], reverse: 2, cam: (t) => framed(P("MICHAEL")(t), { size: "MCU", mm: 135, deg: 18, rise: 0, at: [0, 0.42] }), cut: "CUT to the reverse: Michael fires back", flags: ["centre"] },
    { start: 13.5, end: 16, label: "100mm  PUSH IN · RICHARD IMPATIENT", rig: "DOLLY", subject: "RICHARD", size: "MS", sizeEnd: "MCU", stop: 2, cam: rig.dolly(P("RICHARD"), { size: "MS", mm: 100, deg: 24, rise: 0.18 }, "MCU", 13.5, 16, 0.3), cut: "CUT back to Richard, closer: he thrusts the envelope" },
    { start: 16, end: 19.5, label: "100mm  MCU · THE LAWYER RECEIVES IT", rig: "TRIPOD", subject: "LAWYER", size: "MCU", stop: 2, pair: ["RICHARD", "LAWYER"], cam: (t) => framed(P("LAWYER")(t), { size: "MCU", mm: 105, deg: 12, rise: 0.05, at: [0, 0.42] }), cut: "CUT to the lawyer: he receives the envelope", flags: ["centre"] },
    { start: 19.5, end: 24, label: "135mm  PUSH IN · THE LAWYER READS", rig: "DOLLY", subject: "LAWYER", size: "MCU", sizeEnd: "CU", stop: 2, cam: (t) => { const k = ramp01(t, 20.1, 23.4); const m = P("LAWYER")(t); const a = framed(P("LAWYER")(19.5), { size: "MCU", mm: 135, deg: 48, rise: 0.08, at: [0, 0.42] }); const b = framed(P("LAWYER")(19.5), { size: "CU", mm: 135, deg: 48, rise: 0.08, at: [0, 0.42] }); const pos = a.pos.clone().lerp(b.pos, k).add(m.eye.clone().sub(P("LAWYER")(19.5).eye)); return { pos, target: aimFor(pos, m.eye, 135, [0, 0.42]), mm: 135 }; }, cut: "CUT to the lawyer: he reads, his face changes", flags: ["centre", "compound"] },
  ];
};

// a 0..1 progress with holds at both ends (for the hand-guided master of SH01)
const ramp01 = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------------- Act B: scenes 4-5, 16 s ----------------
const actBShots = (P: ReturnType<typeof planner>): ShotDef[] => {
  const group = V(-0.5, 1.25, -0.3);
  return [
    { start: 0, end: 4.5, label: "24mm  WS MASTER · THE SIBLINGS LAUGH", rig: "TRIPOD", subject: "DANIEL", size: "WS", stop: 4, cam: () => { const pos = V(-0.3, 2.2, 2.6); return { pos, target: aimFor(pos, group, 24, [0, 0]), mm: 24 }; }, cut: "Opens on the three laughing, Richard behind", flags: ["centre"] },
    { start: 4.5, end: 7.5, label: "100mm  PUSH IN · RICHARD CONFUSED", rig: "DOLLY", subject: "RICHARD", size: "MS", sizeEnd: "MCU", stop: 2, cam: rig.dolly(P("RICHARD"), { size: "MS", mm: 100, deg: 15, rise: 0.18 }, "MCU", 4.5, 7.5, 0.5), cut: "CUT to Richard: he does not understand" },
    { start: 7.5, end: 12, label: "28mm  LOCKED FS · SOPHIA CROSSES TO THE BED", rig: "TRIPOD", subject: "SOPHIA", size: "FS", stop: 4, pair: ["SOPHIA", "RICHARD"], cam: () => { const pos = V(0.6, 2.0, 2.6); return { pos, target: aimFor(pos, V(1.1, 1.15, -1.6), 28, [0, 0]), mm: 28 }; }, cut: "CUT wide: her laughter dies as she crosses to the bed", flags: ["centre"] },
    { start: 12, end: 16, label: "135mm  SLOW PUSH · RICHARD'S HORROR", rig: "DOLLY", subject: "RICHARD", size: "MCU", sizeEnd: "CU", stop: 1.4, cam: rig.dolly(P("RICHARD"), { size: "MCU", mm: 135, deg: 20, rise: 0.08 }, "CU", 12, 15.6, 0.7), cut: "CUT in to the horror; the film ends on this frame", flags: ["centre"] },
  ];
};

const specA: SceneSpec = { ...bedroom("DNA01-TheAnnouncement", "THE DNA TEST · ACT A"), actors: cast(false) };
const specB: SceneSpec = { ...bedroom("DNA02-TheTwist", "THE DNA TEST · ACT B"), actors: cast(true) };

export const DNA_TEMPLATES: Piece[] = [
  scenePiece(specA, actAShots(planner(specA)), { scene: "bedroom" }),
  scenePiece(specB, actBShots(planner(specB)), { scene: "bedroom" }),
];
