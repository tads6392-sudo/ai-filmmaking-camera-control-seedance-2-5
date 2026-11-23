# THE DNA TEST — previs templates (vertical 9:16)

Two piece templates built on the shipped engine, configured for a 9:16 vertical pill clip (see
`engine/cinematic/src/frameconfig.ts`; the repo default stays landscape 2.39:1 when that file is reverted).

- `DNA01-TheAnnouncement` (24 s): scenes 1–3 of the script — the announcement, the accusations, the DNA revelation.
- `DNA02-TheTwist` (16 s): scenes 4–5 — the laughter, the final twist. Two references, because a video model's
  reference must stay under 29 s.

Each folder holds the pill clip (`pill.mp4`, 1080×1920, 24 fps, no audio), the stills sheet, and `prompts/video-v1.txt`
(the Seedance 2.5 request text in the repo's prompt-anatomy format).

## Characters → pill colours (one per character, from the engine's tint table)

| Character | Pill |
|---|---|
| Richard Harrington, 76 (in the bed) | red |
| Daniel Harrington, 38 | yellow |
| Michael Harrington, 29 | blue |
| Sophia Harrington, 34 | green |
| Thomas Reed, 62 (lawyer) | magenta |

## How it was built

- `engine/cinematic/src/templates/dna.ts` — the bedroom blockout (king bed, floor-to-ceiling windows, curtains,
  chandelier, bedside table with the envelope, dresser, armchair), five actors with dialogue-timed talk acts, and
  ten shots: Act A six shots, Act B four shots.
- Vertical-format rules learned here and applied in the shot design:
  - A 9:16 frame is a rotated full-frame sensor: 20.25 mm wide × 36 mm tall. Horizontal FOV is narrow (~45° at 24 mm),
    so a five-person master has to stack the family in depth around the bed, not line them up side by side.
  - Dialogue singles run long lenses (100–135 mm) so the camera keeps ~1.5–2.5 m from the face.
  - The eye-dot aim was set explicitly (`at: [0, 0.42]`) because the framer's default upper-third offset measured ~7%
    low in portrait.
  - The measured pass (`tools/check.sh`) passes everywhere except deliberate `JOINT` arm-at-bottom fails, which are
    mannequin-limb checks — invisible on limbless pills.
- The motion pass (`tools/motion.sh`) is clean for both pieces.

## Renders

```bash
cd engine/cinematic
CINEMATIC_GL=swangle CAMERA_CONTROL_HOME=$PWD/.work node render.mjs --videos DNA01-TheAnnouncement,DNA02-TheTwist \
  --out .work/out/pill --clean --boxes --subframes 5 --scale 1 --concurrency 3
```

(`CINEMATIC_GL=swangle` is needed on GPU-less hosts; `angle` is the shipped default.)
