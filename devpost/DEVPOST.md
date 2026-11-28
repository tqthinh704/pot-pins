# Pot Pins

Spatial kitchen timers for Learn AR with SPECS.

## Inspiration

When three pots are going and a timer sounds, you still have to remember which pot it belongs to. A phone adds another thing to handle when your hands are wet or holding a spoon. We wanted the timer to live where the decision happens, just above the pot.

## What it does

Place up to three timers in the space in front of you with a pinch. Each starts at five minutes and runs independently after you pinch its center. Pinch and drag the ring up or down to adjust the time in 30-second steps. The ring pulses amber in the last 30 seconds. At zero it turns red, blinks at 0:00, and triggers a one-shot chime. A short pinch dismisses the finished timer, and a one-second pinch deletes a pin. If the timer due next is outside your field of view, a small arrow at the lower edge points toward it.

## How we built it

We built the Lens in Lens Studio with TypeScript and the Spectacles Interaction Kit (SIK). We used the CLAD workflow with Codex and Lens Studio MCP to build and inspect the scene, drive Interactive Preview, and capture evidence. Each timer has its own deadline and world-space root. Native text and an unlit segmented ring face the camera so the time stays legible as you move. The SPECS placement path requests a World Query surface hit and places the pin 15 cm above a successful hit. Interactive Preview uses a fixed plane 60 cm in front of the camera.

We tried LEAF in Lens Studio 5.23.0. The panel returned an internal error, and the installed LEAF package depended on a different Interaction Kit package from the one in this project. We backed up and detached LEAF to restore TypeScript compilation. We ran the Lens's runtime self-test and exercised the controls in Interactive Preview. The LEAF run stopped before any scenarios were registered.

## Challenges

The same pinch has to express several actions. The center toggles the clock on release, the ring measures vertical travel in 4 cm steps, and a stationary one-second hold deletes. Once a gesture has moved far enough to adjust time, the long-hold action is suppressed. We also had to verify that moving the camera changes how the pins project without moving their world positions, and that the edge arrow follows the running timer with the earliest deadline.

## Accomplishments that we're proud of

We placed three separate pins, ran their countdowns together, and changed one pin by 30 seconds in each direction while the other two kept counting. We saw the amber pulse, persistent red completion state, and dismissal in Preview. Turning the camera revealed the off-screen arrow, and looking back hid it. The runtime self-test covered all five done criteria, including rejection of a fourth pin.

## What we learned

For a spatial timer, the most useful answer is which pot needs attention. Keeping the timer at the placement point handles that while it is visible. When it leaves the view, pointing to just the next running timer keeps the edge of the display clear. Preview helped us check state and geometry. Comfort and gesture feel need a separate on-glasses pass.

## What's next for Pot Pins

Try placing pins on real cookware and counters with SPECS. Check tracking around hands holding utensils, readability against bright surfaces and steam, and whether the amber pulse and chime are noticeable at kitchen noise levels. Tune placement height and interaction thresholds from those sessions.

## Judge it

| Question | Result |
| --- | --- |
| Does it share my view? | Yes in the design and Preview. The timers sit over the view, with no menu or full-screen panel. |
| Does it draw in my world? | Yes in Interactive Preview. The pins stayed at their world positions on the simulated plane as the camera moved. Physical surface placement still needs verification on SPECS. |
| Are my hands free? | The design requires a brief pinch for control and no handheld device. Real pinch tracking while handling cookware has yet to be tested. |

**Comfort check.** In Preview, the camera turn kept the pin locations stable, the rings left the rest of the view open, and the arrow appeared only when the next timer was out of view. The simulated scene did not measure eye strain, sustained comfort, or glare.

**Logic proven** by runtime self-tests and simulated Preview gestures and camera movement. **Feel unproven** on glasses, including physical placement, interaction comfort, bright-kitchen readability, and chime audibility. All testing took place in Lens Studio.
