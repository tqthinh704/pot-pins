# Pot Pins

Pot Pins is a SPECS Lens that places up to three independent kitchen countdowns in your world. A pin's ring turns amber in the last 30 seconds and red when time runs out. An arrow at the lower edge points toward the soonest-finishing running timer when it leaves the view.

## Open and run

1. Open [PotPins.esproj](../PotPins.esproj) in Lens Studio 5.23 or later.
2. Wait for TypeScript to compile and open the Preview panel. Select **SPECS** and **Interactive** input. The demo uses the bundled **Plane** scene.
3. Click an empty spot in the preview to place a pin. Use the mouse to simulate pinches and drags. Use Interactive Preview's camera controls to look away and back.
4. Refresh Preview to clear the pins and rerun the built-in self-test. The Logger reports the five criteria and the number of registered SIK interactors.

## Controls

| Action | SPECS gesture | Interactive Preview |
| --- | --- | --- |
| Place a ready 5:00 timer | Pinch toward the placement point | Click an empty spot on the Preview plane |
| Start or pause | Briefly pinch the center | Click the digits |
| Adjust by 30 seconds per step | Pinch and drag the ring up to add or down to subtract | Click and drag the ring vertically |
| Dismiss a finished timer | Briefly pinch the red pin | Click the red pin |
| Delete a timer | Hold a stationary pinch for one second | Hold the mouse button on the pin for one second |

## File map

| Path | Contents |
| --- | --- |
| [PotPins.esproj](../PotPins.esproj) and [Assets/Scene.scene](../Assets/Scene.scene) | Lens Studio project and SPECS scene wiring |
| [Assets/Scripts/PotPins.ts](../Assets/Scripts/PotPins.ts) | SIK input, placement, pin lifecycle, and chime |
| [Assets/Scripts/PinState.ts](../Assets/Scripts/PinState.ts) | Timer state, gestures, and earliest-deadline selection |
| [Assets/Scripts/PinView.ts](../Assets/Scripts/PinView.ts) and [EdgeIndicator.ts](../Assets/Scripts/EdgeIndicator.ts) | Rings, time display, and off-screen arrow |
| [Assets/Scripts/SelfTest.ts](../Assets/Scripts/SelfTest.ts) | Five runtime checks in Lens Studio Preview |
| [design-brief.md](design-brief.md), [BUILD_LOG.md](BUILD_LOG.md), and [DEVPOST.md](DEVPOST.md) | Design, verification evidence, and submission copy |
| [video/pot-pins-demo.mp4](video/pot-pins-demo.mp4) and [video/CAPTIONS.md](video/CAPTIONS.md) | Interactive Preview demo and caption transcript |

## Limitations

Preview uses a simulated plane. Placement on actual surfaces via World Query, real pinch tracking, kitchen readability, comfort, and chime audibility still need testing on SPECS. Pins are session-local, and the limit is three. LEAF is detached, with the backed-up package in [tooling-backup](tooling-backup/).

## License

MIT is intended for the original Pot Pins code. The project currently has no checked-in MIT license text or copyright notice. Bundled Snap packages and other third-party assets are subject to their own terms.
