import { SIK } from "SpectaclesInteractionKit.lspkg/SIK";
import { Interactor, InteractorInputType, InteractorTriggerType } from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor";
import { HandInteractor } from "SpectaclesInteractionKit.lspkg/Core/HandInteractor/HandInteractor";
import { CENTER_RADIUS, DEFAULT_SECONDS, MAX_PINS, PinGesture, PinState, RING_RADIUS, TARGET_RADIUS, fallbackDepth, soonest } from "./PinState";
import { PinView } from "./PinView";
import { EdgeIndicator } from "./EdgeIndicator";
import { runSelfTest } from "./SelfTest";

export type PotPin = { timer: PinState; view: PinView; audio?: AudioComponent };
type Ray = { origin: vec3; direction: vec3 };
type Hold = {
  pin: PotPin;
  gesture: PinGesture;
  originY: number;
  normal: vec3;
  direct: boolean;
};
type Input = { interactor: Interactor; down: boolean; hold?: Hold };

@component
export class PotPins extends BaseScriptComponent {
  @input camera: Camera;
  @input font: Font;
  @input ringMaterial: Material;
  @input chime: AudioTrackAsset;
  @input runPreviewSelfTest: boolean = true;

  private pins: PotPin[] = [];
  private inputs: Input[] = [];
  private indicator: EdgeIndicator;
  private hitSession?: HitTestSession;
  private pending = new Set<() => void>();
  private nextId = 1;

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.start());
    this.createEvent("OnDestroyEvent").bind(() => {
      this.pending.clear();
      this.hitSession?.stop();
      this.indicator?.destroy();
      this.pins.slice().forEach(pin => this.removePin(pin));
    });
  }

  private start(): void {
    if (!this.camera || !this.font || !this.ringMaterial) {
      print("[Pot Pins] Assign the camera, Roboto font and unlit ring material.");
      return;
    }
    this.indicator = new EdgeIndicator(this.camera, this.ringMaterial);
    if (global.deviceInfoSystem.isEditor() && this.runPreviewSelfTest) {
      runSelfTest(this, this.camera, this.indicator);
    }
    this.inputs = SIK.InteractionManager
      .getInteractorsByType(InteractorInputType.BothHands | InteractorInputType.Mouse)
      .map(interactor => ({ interactor, down: false }));

    // Real surface depth is a device capability. Preview uses the 60 cm plane.
    if (!global.deviceInfoSystem.isEditor()) {
      try {
        const worldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule;
        this.hitSession = worldQuery.createHitTestSession();
        this.hitSession.start();
      } catch {
        this.hitSession = undefined;
      }
    }
    this.createEvent("LateUpdateEvent").bind(() => this.update(getTime()));
    print("[Pot Pins] Ready with " + this.inputs.length + " SIK interactors.");
  }

  createPin(position: vec3, seconds = DEFAULT_SECONDS, diagnostic = false): PotPin | undefined {
    if (this.pins.length >= MAX_PINS || this.pins.some(pin =>
      pin.view.root.getTransform().getWorldPosition().sub(position).length < RING_RADIUS * 2 + 0.6
    )) return;

    const name = diagnostic ? "Pot Pin SelfTest" : "Pot Pin " + this.nextId++;
    const view = new PinView(name, position, this.camera, this.font, this.ringMaterial);
    const pin: PotPin = { timer: new PinState(seconds), view };
    if (this.chime && !diagnostic) {
      pin.audio = view.root.createComponent("Component.AudioComponent") as AudioComponent;
      pin.audio.audioTrack = this.chime;
      pin.audio.volume = 0.25;
    }
    this.pins.push(pin);
    view.render(pin.timer, this.camera, getTime());
    if (!diagnostic && global.deviceInfoSystem.isEditor()) print("[Pot Pins] Placed " + name + " at " + position);
    return pin;
  }

  removePin(pin: PotPin): void {
    const index = this.pins.indexOf(pin);
    if (index < 0) return;
    this.pins.splice(index, 1);
    pin.view.root.destroy();
    for (const input of this.inputs) {
      if (input.hold?.pin === pin) input.hold = undefined;
    }
  }

  advance(now: number): void {
    for (const pin of this.pins) {
      if (pin.timer.tick(now)) pin.audio?.play(1);
      pin.view.render(pin.timer, this.camera, now);
    }
    this.indicator.update(soonest(this.pins)?.view.root.getTransform().getWorldPosition());
  }

  private update(now: number): void {
    for (const input of this.inputs) this.readInput(input, now);
    this.advance(now);
  }

  private readInput(input: Input, now: number): void {
    const interactor = input.interactor;
    const active = interactor.isActive();
    const down = active && (interactor.currentTrigger & InteractorTriggerType.Pinch) !== 0;
    const ray = this.ray(interactor);
    const hand = interactor.inputType === InteractorInputType.Mouse ? undefined : (interactor as HandInteractor).hand;
    const finger = hand?.isTracked() ? hand.indexTip.position : undefined;
    if (down && !input.down) {
      this.begin(input, ray, finger, now);
    } else if (input.hold) {
      if (down) {
        const { pin, gesture, originY, direct, normal } = input.hold;
        const point = direct ? finger : this.intersect(ray, pin.view.root.getTransform().getWorldPosition(), normal);
        if (point) {
          const steps = gesture.move(point.y - originY);
          if (steps !== 0 && pin.timer.adjust(now, steps)) pin.audio?.play(1);
        }
        if (gesture.held(now)) {
          this.removePin(pin);
        }
      } else {
        if (active && (!hand || finger)) {
          const { pin, gesture } = input.hold;
          if (pin.timer.tick(now)) pin.audio?.play(1);
          const action = gesture.release(now, pin.timer.phase === "done");
          if (action === "remove") this.removePin(pin);
          if (action === "toggle") pin.timer.toggle(now);
        }
        input.hold = undefined;
      }
    }
    input.down = down;
  }

  private begin(input: Input, ray: Ray | undefined, finger: vec3 | undefined, now: number): void {
    let closest: { pin: PotPin; distance: number; point: vec3; direct: boolean; normal: vec3 } | undefined;
    for (const pin of this.pins) {
      const transform = pin.view.root.getTransform();
      const center = transform.getWorldPosition();
      const normal = this.camera.getTransform().getWorldPosition().sub(center).normalize();
      const direct = !!finger && finger.sub(center).length <= TARGET_RADIUS;
      const point = direct ? finger : this.intersect(ray, center, normal);
      if (!point) continue;
      const distance = point.sub(center).length;
      if (distance <= TARGET_RADIUS && (!closest || distance < closest.distance)) {
        closest = { pin, distance, point, direct, normal };
      }
    }
    if (closest) {
      const { pin, distance, point, direct, normal } = closest;
      if (!this.inputs.some(other => other.hold?.pin === pin)) {
        input.hold = { pin, gesture: new PinGesture(distance <= CENTER_RADIUS, now), originY: point.y, normal, direct };
      }
      return;
    }
    this.place(ray, input.interactor.inputType === InteractorInputType.Mouse);
  }

  private place(ray: Ray | undefined, mouse: boolean): void {
    if (this.pins.length + this.pending.size >= MAX_PINS) return;
    const transform = this.camera.getTransform();
    const origin = transform.getWorldPosition();
    const forward = transform.getWorldRotation().multiplyVec3(new vec3(0, 0, -1));
    const depth = fallbackDepth(this.camera.near);
    const target = mouse ? this.intersect(ray, origin.add(forward.uniformScale(60)), forward) : undefined;
    const fallback = target ?? this.camera.screenSpaceToWorldSpace(new vec2(0.5, 0.5), depth);
    if (!this.hitSession) {
      this.createPin(fallback);
      return;
    }

    const source = ray ?? { origin, direction: forward };
    const complete = (hit?: WorldQueryHitTestResult): void => {
      if (!this.pending.delete(expire)) return;
      this.createPin(hit ? hit.position.add(new vec3(0, 15, 0)) : fallback);
    };
    const expire = () => complete();
    this.pending.add(expire);
    const timeout = this.createEvent("DelayedCallbackEvent");
    timeout.bind(() => {
      expire();
      this.removeEvent(timeout);
    });
    timeout.reset(0.45);
    try {
      this.hitSession.hitTest(source.origin, source.origin.add(source.direction.uniformScale(150)), complete);
    } catch {
      complete();
    }
  }

  private ray(interactor: Interactor): Ray | undefined {
    const origin = interactor.startPoint;
    const direction = interactor.direction;
    return origin && direction && direction.length > 0.01 ? { origin, direction: direction.normalize() } : undefined;
  }

  private intersect(ray: Ray | undefined, point: vec3, normal: vec3): vec3 | undefined {
    if (!ray) return;
    const dot = ray.direction.dot(normal);
    if (Math.abs(dot) < 0.0001) return;
    const distance = point.sub(ray.origin).dot(normal) / dot;
    return distance >= 0 ? ray.origin.add(ray.direction.uniformScale(distance)) : undefined;
  }
}
