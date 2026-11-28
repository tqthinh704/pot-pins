---
status: draft
lens: Pot Pins
---

# Pot Pins — design brief

## The one spatial moment
You are cooking with both hands busy. You look at a pot on the stove, pinch once, and a countdown ring appears floating just above that pot. Three pots, three rings, each pinned to its own spot. When one is about to finish, its ring pulses and turns amber, so a glance tells you *which* pot needs you, not just that "a timer went off".

## Why it belongs on glasses
A phone or oven timer tells you that *a* timer ended, not *which* pot. Your hands are wet or holding a spoon, so unlocking a phone is friction. Pinning the timer to the physical pot puts the information where your eyes already are and keeps your hands free.

## Product or overlay
Overlay. Pot Pins adds small world-locked timers to the user's own kitchen; it does not replace the view or create a scene.

## Where things live
- Each timer is a ring plus a large number (mm:ss), world-locked about 15 cm above the spot where it was placed (on a surface in front of the user, roughly 0.5–1.5 m away).
- Up to 3 pins at once. Pins keep their position when the user turns away and comes back.
- A tiny "next to finish" indicator lives at the lower edge of the field of view and points toward the pin that finishes first (only when that pin is out of view).

## Hands and input
- Pinch on a surface: place a new pin (default 5:00).
- Pinch-and-drag up/down on a pin's ring: add/remove time in 30-second steps (number updates live).
- Pinch the pin's center: start / pause.
- Long pinch (1 s) on a pin: delete it.
- All interactions via SIK (Spectacles Interaction Kit); targets at least 3 cm, never require precise aiming.

## When things show
- Running: white ring draining clockwise, big digits.
- Last 30 s: ring turns amber and pulses slowly.
- Done: ring turns red, digits show 0:00 and blink, a soft chime plays once; stays until the user pinches it (dismiss) or deletes it.
- Paused: ring is dimmed with a pause glyph.
- Nothing else is shown: no menus, no settings panels.

## Done criteria
1. Pinching on a surface in Interactive Preview creates a pin that stays world-locked at that position while the camera moves.
2. Three pins can run at the same time with independent countdowns; adding or removing 30 s on one pin does not affect the others.
3. A pin turns amber at 30 s remaining and red at 0:00, and stays red until dismissed.
4. Pinch on center toggles start/pause; long pinch deletes the pin.
5. When the soonest-finishing pin is out of view, the edge indicator points toward it; when it is in view, the indicator hides.

## Out of scope
- Recipe steps, voice commands, recognizing pots or food, syncing with phones or ovens, more than 3 timers, cloud storage.

## Risks and open questions
- Surface placement in preview may be less reliable than on device; fall back to placing the pin at a fixed distance along the gaze ray if no surface is hit.
- Readability over steam/bright kitchens is unproven in preview ("feel unproven").
- Chime volume and pulse speed need on-device tuning.

## Build notes for CLAD
Build for the Lens Studio preview. Use SIK and UI Kit. Write LEAF tests for each done criterion. Do not record, store or identify people.

## After the build: judge it
Run the tests, walk around in Interactive Preview, ask the three questions (does it share my view, does it draw in my world, are my hands free), do the comfort check, label results "logic proven" vs "feel unproven", fix with design notes, then submit.
