import { addVisual, makeMesh } from "./PinView";
import { inView } from "./PinState";

export class EdgeIndicator {
  private readonly root: SceneObject;

  constructor(private readonly camera: Camera, material: Material) {
    this.root = global.scene.createSceneObject("Next pin direction");
    this.root.layer = camera.renderLayer;
    const arrow = makeMesh();
    arrow.appendVerticesInterleaved([
      1.35, 0, 0, -0.8, 0.82, 0, -0.35, 0, 0, -0.8, -0.82, 0
    ]);
    arrow.appendIndices([0, 1, 2, 0, 2, 3]);
    arrow.updateMesh();
    const color = material.clone();
    color.mainPass.baseColor = new vec4(1, 0.76, 0.35, 1);
    addVisual(this.root, "Direction arrow", arrow, color);
    this.root.enabled = false;
  }

  update(target?: vec3): void {
    this.root.enabled = false;
    if (!target) return;

    const cameraTransform = this.camera.getTransform();
    const local = cameraTransform.getInvertedWorldTransform().multiplyPoint(target);
    const point = this.camera.worldSpaceToScreenSpace(target);
    const depth = -local.z;
    if (inView(point.x, point.y, depth)) return;

    const x = depth > 0 ? Math.max(0.12, Math.min(0.88, point.x)) : local.x >= 0 ? 0.88 : 0.12;
    const direction = Math.abs(local.x) + Math.abs(local.y) < 0.01
      ? -Math.PI / 2 : Math.atan2(local.y, local.x);
    const transform = this.root.getTransform();
    transform.setWorldPosition(this.camera.screenSpaceToWorldSpace(new vec2(x, 0.88), 35));
    transform.setWorldRotation(cameraTransform.getWorldRotation().multiply(
      quat.angleAxis(direction, new vec3(0, 0, 1))
    ));
    this.root.enabled = true;
  }

  get visible(): boolean {
    return this.root.enabled;
  }

  destroy(): void {
    this.root.destroy();
  }
}
