import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, Vector2, type Object3D } from 'three';
import type { Mark } from './pen';

const TAU = Math.PI * 2;
let order = 0;
/** Everything is flat, so what is drawn later lies on top. */
export const layer = (n: number) => { order = n; };
const inks = new Map<string, MeshBasicMaterial>();
export const ink = (color: string) => { let m = inks.get(color); if (!m) inks.set(color, (m = new MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }))); return m; };
export const add = (to: Object3D, g: BufferGeometry, m: MeshBasicMaterial) => { const x = new Mesh(g, m); x.renderOrder = ++order; x.frustumCulled = false; to.add(x); return x; };
/** A line with round ends and joints, as triangles; the phone's own lines are always one pixel wide. */
export function ribbon(pts: number[][], width: number, closed: boolean) {
  const at: number[] = [], h = width / 2, n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], len = Math.hypot(bx - ax, by - ay) || 1, nx = (-(by - ay) / len) * h, ny = ((bx - ax) / len) * h;
    at.push(ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, bx + nx, by + ny, 0, ax - nx, ay - ny, 0, bx - nx, by - ny, 0);
  }
  for (const [x, y] of pts) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU; at.push(x, y, 0, x + Math.cos(a) * h, y + Math.sin(a) * h, 0, x + Math.cos(b) * h, y + Math.sin(b) * h, 0); }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
}
export const area = (pts: number[][]) => new ShapeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x, y))));
export const paint = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide });
/** Many shapes as one drawing: on the phone the number of draws costs more than the number of triangles. */
export function put(to: Object3D, marks: Mark[]) {
  if (!marks.length) return null;
  const at: number[] = [], tint: number[] = [], c = new Color();
  const take = (g: BufferGeometry, color: string) => {
    const p = g.getAttribute('position'), n = g.index ? g.index.count : p.count; c.set(color);
    for (let i = 0; i < n; i++) { const j = g.index ? g.index.getX(i) : i; at.push(p.getX(j), p.getY(j), 0); tint.push(c.r, c.g, c.b); }
    g.dispose();
  };
  for (const m of marks) { if (m.fill) take(area(m.pts), m.fill); if (m.line) take(ribbon(m.pts, m.width, m.closed), m.line); }
  return add(to, new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)), paint);
}
export const drop = (g: Object3D) => { g.traverse((o) => { if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose(); }); g.clear(); };
