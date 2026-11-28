import { PinState, RING_RADIUS, timerText } from "./PinState";

const SEGMENTS = 64;
const WHITE = new vec4(1, 1, 1, 1);
const AMBER = new vec4(1, 0.59, 0.12, 1);
const RED = new vec4(1, 0.16, 0.16, 1);
const DIM = new vec4(0.40, 0.43, 0.47, 1);
const TRACK = new vec4(0.17, 0.19, 0.22, 1);

export function makeMesh(): MeshBuilder {
  const mesh = new MeshBuilder([{ name: "position", components: 3 }]);
  mesh.topology = MeshTopology.Triangles;
  mesh.indexType = MeshIndexType.UInt16;
  return mesh;
}

function buildArc(mesh: MeshBuilder, start: number, outer: number, inner: number): void {
  if (mesh.getIndicesCount() > 0) mesh.eraseIndices(0, mesh.getIndicesCount());
  if (mesh.getVerticesCount() > 0) mesh.eraseVertices(0, mesh.getVerticesCount());
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = start; i <= SEGMENTS; i++) {
    const angle = i / SEGMENTS * Math.PI * 2;
    const x = Math.sin(angle);
    const y = Math.cos(angle);
    vertices.push(x * outer, y * outer, 0, x * inner, y * inner, 0);
    if (i === start) continue;
    const k = (i - start) * 2;
    indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  mesh.appendVerticesInterleaved(vertices);
  mesh.appendIndices(indices);
  mesh.updateMesh();
}

export function addVisual(
  parent: SceneObject, name: string, mesh: MeshBuilder, material: Material
): RenderMeshVisual {
  const object = global.scene.createSceneObject(name);
  object.setParent(parent);
  object.layer = parent.layer;
  const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  visual.mesh = mesh.getMesh();
  visual.mainMaterial = material;
  return visual;
}

export class PinView {
  readonly root: SceneObject;
  private readonly label: Text;
  private readonly arc: RenderMeshVisual;
  private readonly pauseGlyph: RenderMeshVisual;
  private readonly arcMesh = makeMesh();
  private readonly color: Material;
  private lastStart = -1;

  constructor(name: string, position: vec3, camera: Camera, font: Font, material: Material) {
    this.root = global.scene.createSceneObject(name);
    this.root.layer = camera.renderLayer;
    this.root.getTransform().setWorldPosition(position);

    const track = makeMesh();
    buildArc(track, 0, RING_RADIUS - 0.09, RING_RADIUS - 0.42);
    const trackColor = material.clone();
    trackColor.mainPass.baseColor = TRACK;
    addVisual(this.root, "Ring track", track, trackColor);

    this.color = material.clone();
    buildArc(this.arcMesh, 0, RING_RADIUS, RING_RADIUS - 0.55);
    this.arc = addVisual(this.root, "Countdown arc", this.arcMesh, this.color);
    this.arc.getTransform().setLocalPosition(new vec3(0, 0, 0.025));

    const label = global.scene.createSceneObject("Countdown digits");
    label.setParent(this.root);
    label.layer = this.root.layer;
    label.getTransform().setLocalPosition(new vec3(0, 0.22, 0.06));
    this.label = label.createComponent("Component.Text") as Text;
    this.label.font = font;
    this.label.size = 100;
    this.label.horizontalAlignment = HorizontalAlignment.Center;
    this.label.verticalAlignment = VerticalAlignment.Center;
    // Text's built-in glyph shader is unlit and preserves the font atlas alpha.
    this.label.textFill.color = WHITE;

    const glyph = makeMesh();
    glyph.appendVerticesInterleaved([
      -0.45, -2.27, 0.06, -0.17, -2.27, 0.06, -0.17, -1.47, 0.06, -0.45, -1.47, 0.06,
       0.17, -2.27, 0.06,  0.45, -2.27, 0.06,  0.45, -1.47, 0.06,  0.17, -1.47, 0.06
    ]);
    glyph.appendIndices([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    glyph.updateMesh();
    const glyphColor = material.clone();
    glyphColor.mainPass.baseColor = WHITE;
    this.pauseGlyph = addVisual(this.root, "Pause glyph", glyph, glyphColor);
  }

  render(timer: PinState, camera: Camera, now: number): void {
    const transform = this.root.getTransform();
    const cameraTransform = camera.getTransform();
    const toward = cameraTransform.getWorldPosition().sub(transform.getWorldPosition());
    if (toward.length > 0.01) transform.setWorldRotation(quat.lookAt(toward.normalize(), cameraTransform.up));

    const phase = timer.phase;
    const done = phase === "done";
    const idle = phase === "paused" || phase === "ready";
    const pulse = phase === "amber" ? 0.74 + 0.26 * Math.cos(now * Math.PI * 1.6) : 1;
    const ring = done ? RED : phase === "amber" ? AMBER : idle ? DIM : WHITE;
    this.color.mainPass.baseColor = new vec4(ring.x * pulse, ring.y * pulse, ring.z * pulse, 1);
    const start = done ? 0 : SEGMENTS - Math.max(1, Math.ceil(timer.remaining / timer.span * SEGMENTS));
    if (start !== this.lastStart) {
      buildArc(this.arcMesh, start, RING_RADIUS, RING_RADIUS - 0.55);
      this.lastStart = start;
    }

    const text = timerText(timer.remaining);
    if (this.label.text !== text) this.label.text = text;
    this.label.textFill.color = done ? RED : WHITE;
    this.label.enabled = timer.doneAt === null || (now - timer.doneAt) % 0.9 < 0.59;
    this.pauseGlyph.enabled = idle;
  }
}
