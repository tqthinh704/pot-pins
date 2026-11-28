import type { PotPin, PotPins } from "./PotPins";
import { EdgeIndicator } from "./EdgeIndicator";
import { PinGesture, fallbackDepth, timerText } from "./PinState";

function check(criterion: string, condition: boolean): void {
  print("[Pot Pins] SELFTEST " + criterion + ": " + (condition ? "PASS" : "FAIL"));
}

export function runSelfTest(controller: PotPins, camera: Camera, indicator: EdgeIndicator): void {
  const fixtures: PotPin[] = [];
  function place(x: number, seconds: number): PotPin {
    const center = camera.screenSpaceToWorldSpace(new vec2(0.5, 0.5), fallbackDepth(camera.near));
    const position = center.add(camera.getTransform().right.uniformScale((x - 0.5) * 80));
    const pin = controller.createPin(position, seconds, true);
    if (!pin) throw new Error("Fixture could not be created");
    fixtures.push(pin);
    return pin;
  }

  try {
    const a = place(0.5, 31);
    const b = place(-0.5, 90);
    const c = place(1.5, 120);
    const root = a.view.root;
    const transform = root.getTransform();
    const before = transform.getWorldPosition();
    controller.advance(0);
    const full = controller.createPin(before.add(new vec3(0, 20, 0)), 60, true);
    if (full) fixtures.push(full);
    check("C1 root anchor and three-pin limit", !root.getParent()
      && root.getTransform().getWorldPosition().sub(before).length < 0.01 && !full);

    for (const pin of fixtures) pin.timer.toggle(0);
    controller.advance(1);
    const drag = new PinGesture(false, 1);
    a.timer.adjust(1, drag.move(4.1));
    const increased = a.timer.remaining === 60;
    a.timer.adjust(1, drag.move(0));
    check("C2 separate deadlines and +30/-30 drag", increased && a.timer.remaining === 30
      && b.timer.remaining === 89 && c.timer.remaining === 119);

    controller.advance(1);
    const amber = a.timer.phase === "amber";
    controller.advance(31);
    controller.advance(40);
    check("C3 amber, zero and persistent done", amber
      && a.timer.phase === "done" && timerText(a.timer.remaining) === "0:00"
      && new PinGesture(true, 40).release(40.2, true) === "remove");

    const tap = new PinGesture(true, 40);
    if (tap.release(40.2, false) === "toggle") b.timer.toggle(40.2);
    const paused = b.timer.phase === "paused";
    const remaining = b.timer.remaining;
    controller.advance(40.3);
    if (new PinGesture(true, 40.3).release(40.4, false) === "toggle") b.timer.toggle(40.4);
    const resumed = b.timer.running && b.timer.remaining === remaining;
    const hold = new PinGesture(true, 40.4);
    const deletes = !hold.held(41.39) && hold.release(41.41, false) === "remove";
    if (deletes) controller.removePin(c);
    check("C4 pause, resume and one-second delete", paused && resumed && deletes && isNull(c.view.root));

    controller.advance(42);
    const shows = indicator.visible;
    b.view.root.getTransform().setWorldPosition(before);
    controller.advance(43);
    check("C5 offscreen soonest and in-view hide", shows && !indicator.visible);
  } catch (error) {
    print("[Pot Pins] SELFTEST FAIL: " + error);
  } finally {
    fixtures.forEach(pin => controller.removePin(pin));
    controller.advance(getTime());
  }
}
