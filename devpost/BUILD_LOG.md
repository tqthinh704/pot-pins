# Pot Pins build log

Date: 2026-11-29 (Vietnam time)

## Build

The saved SPECS scene contains the template camera and Spectacles Interaction Kit 0.18.0, plus one Pot Pins controller. The controller creates root-level pins at runtime. Each pin uses a native unlit Text component with Roboto, a camera-facing segmented ring, and its own timer. The chime is a local two-tone audio asset.

New pins start at 5:00 and wait for a center pinch. A ring drag changes the time in 30-second steps per 4 cm of vertical movement. A one-second stationary pinch deletes a pin. The edge arrow tracks the running timer with the least time left. On SPECS, the controller requests a World Query hit and offsets a successful hit upward by 15 cm. Interactive Preview uses a plane 60 cm ahead of the camera. The Preview mouse places at the pointer's position on that plane, while hand input falls back to the center gaze ray.

## Done criteria

| # | Brief criterion | Status | Evidence and limits |
|---|---|---|---|
| 1 | Pinch places a world-locked pin, with a maximum of three | **logic proven** | Three injected SIK Preview gestures created pins at separate positions on the 60 cm plane. An 8 cm camera translation shifted their projections. Resetting the pose restored the original layout. Runtime SelfTest checked that pin roots are independent of the camera and rejected a fourth pin. Physical World Query surface hits are **not verified**. |
| 2 | Three independent countdowns and per-pin ±30-second adjustment | **logic proven** | Three pins ran together. Ring drags changed the paused center pin from 4:58 to 4:28 and back to 4:58 while the other two continued. Runtime SelfTest checked independent deadlines and both drag directions. |
| 3 | Amber pulse in the final 30 seconds, then persistent red with blinking 0:00 | **logic proven** | Runtime SelfTest checked the threshold at 30 seconds. Live Preview showed an amber arc at 0:28, varying intensity at 0:10 and 0:09, and a red ring with digits blinking at zero. The red ring persisted across subsequent captures until a center gesture dismissed it. Chime audibility is **not verified**. |
| 4 | Center pinch starts or pauses and a one-second pinch deletes | **logic proven** | Live center gestures started, paused, and resumed the middle timer. A 1.25-second hold deleted the left timer before release while the right timer remained. Runtime SelfTest checked the one-second boundary. |
| 5 | Edge indicator points to the earliest running pin when it is out of view and hides when it returns | **logic proven** | With the middle timer earliest, rotating the camera 31° right showed a left-pointing arrow at the lower edge. Resetting the camera restored the timer and hid the arrow. Runtime SelfTest checked both states. |

On-glasses pinch, drag, and hold feel, readability in a bright or steamy kitchen, and comfort over time are **feel unproven**.

## Preview evidence

- [Placement at 5:00](shots/placement.png)
- [Three running pins](shots/three-pins.png)
- [Amber warning](shots/amber.png)
- [Red at 0:00](shots/red.png)
- [Paused pin](shots/paused.png)
- [Offscreen edge indicator](shots/edge-indicator.png)

The earlier `shots/pot-pins-preview.png` belongs to the previous prototype. The latest startup reported `PASS` for C1–C5 and three registered SIK interactors. The final `RunAndCollectLogsTool` tail showed no errors.

## LEAF and Preview tooling

`open_leaf_panel` was attempted once. LEAF Plugin 5.23.0 returned MCP error `-32603`, `InternalError: Value is not a native object`, at `main.js:4249:25`. No LEAF scenarios were registered or run. The installed LEAF package imported `InteractionKit.lspkg`, which differs from the project's `SpectaclesInteractionKit.lspkg`. The original LEAF package and metadata were copied and hash-verified in [tooling-backup](tooling-backup/) before detaching the package to restore TypeScript compilation.

`PreviewInteractTool` returned that its automatically installed handler did not respond after reset. The helper installed dependencies on `InteractionKit.lspkg` and `UIKit.lspkg` and Preview stopped compiling. Its newly added handler and packages were removed. Lens Studio's file watcher then compiled the project, and `InjectPreviewGesture` plus `MovePreviewCamera` provided the live evidence above. The project was saved with the controller, camera, Roboto, unlit ring material, and chime wired.

## Submission assets

- [Demo video](video/pot-pins-demo.mp4) and [caption transcript](video/CAPTIONS.md). The silent 1:32 MP4 is H.264 at 1280 × 720 and 24 fps. It shows three placements and independent starts, a center pause and resume, −30 and +30 second ring drags, the arrow appearing during a camera turn and disappearing on return, amber at 0:30, blinking red at 0:00, dismissal, and a one-second pinch deleting the left pin.
- [Preview source frames](video/frames/). Captured 347 live screenshots with the Lens Studio Preview MCP tool, using `InjectPreviewGesture` and `MovePreviewCamera` for input. Capture targeted four frames per second and averaged approximately 3.7 fps in the first sequence and 2.8 fps in the second due to screenshot and input latency. The video labels simulated input and the countdown cut. Eight regular ring drags shortened the paused center timer from 4:46 to 0:46 for the demo. The saved project retains its 5:00 default.
- [Devpost submission text](DEVPOST.md) and [repository README](README.md). The submission records the three spatial questions, the Preview comfort check, and the distinction between logic proven in Preview and feel unproven on SPECS. The README documents setup, controls, project files, limitations, and the intended MIT license for the original code. The repository has no checked-in MIT license text or copyright notice.
- Preview was refreshed after capture. The latest log reported five self-test passes, three SIK interactors, and zero errors.
