import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, OrthographicCamera, DoubleSide, type Object3D } from 'three';
import { add, area, drop, ink, layer, paint, put, ribbon } from './flat';
import type { Dot, Larry } from './larry';
import { faceOf, hatOf, tubeOf } from './parts';
import { E, e, INK, k, R, r, star } from './pen';
import { figure } from './people';
import { PLACE } from './places';
import type { Target } from './sale';
import type { Stage } from './stage';

const HALF = 27, THIN = 11, RIM = 4.5, TAU = Math.PI * 2;
type Point = { x: number; y: number; nx: number; ny: number; half: number; far: number };
/** A soft line through the chain, with a round end past the last point. */
function curve(dots: Dot[], half: number, per: number): Point[] {
  const out: Point[] = [], at = (i: number) => dots[Math.max(0, Math.min(dots.length - 1, i))], n = dots.length - 1;
  for (let i = 0; i < n * per + 1; i++) {
    const j = Math.min(n - 1, Math.floor(i / per)), t = i / per - j, a = at(j - 1), b = at(j), c = at(j + 1), d = at(j + 2);
    const f = (q: 'x' | 'y') => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
    out.push({ x: f('x'), y: f('y'), nx: 0, ny: 0, half, far: i / per });
  }
  const z = out[out.length - 1], y = out[out.length - 3], len = Math.hypot(z.x - y.x, z.y - y.y) || 1, ux = (z.x - y.x) / len, uy = (z.y - y.y) / len;
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); out.push({ x: z.x + ux * Math.sin(a) * half, y: z.y + uy * Math.sin(a) * half, nx: 0, ny: 0, half: half * Math.cos(a), far: n }); }
  out.forEach((o, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], q = Math.hypot(b.x - a.x, b.y - a.y) || 1; o.nx = -(b.y - a.y) / q; o.ny = (b.x - a.x) / q; });
  return out;
}
type Tube = { rim: Mesh; skin: Mesh; shine: Mesh; dots: number; per: number; half: number };
type Bit = { m: Mesh; x: number; y: number; vx: number; vy: number; t: number; long: number; q: number };
type Fly = { g: Group; vx: number; vy: number; q: number; t: number };
type Actor = { id: number; kind: Target['kind']; side: number; g: Group; top: Group; hit: number; x: number; y: number };

export type Scene = ReturnType<typeof newScene>;
export function newScene() {
  const root = new Group(), camera = new OrthographicCamera(0, 400, 0, 800, 0.1, 1000), world = new Group(), back = new Group(), rays = new Group(), crowd = new Group(), larry = new Group(), sky = new Group(), front = new Group();
  camera.position.z = 500; (camera as { manual?: boolean }).manual = true;
  root.add(world); world.add(sky, rays, back, crowd, larry, front);
  let t = 0, k1 = 1, goK = 1, cx = 200, gy = 600, goY = 600, place = -1, wore = '', shake = 0, glad = 0, oopsy = 0, bands: Color[] = [new Color('#FF3B30')];

  layer(0);
  const field = add(sky, area([[-2000, -3000], [2000, -3000], [2000, 0], [-2000, 0]]), new MeshBasicMaterial({ color: '#19B5FF', depthTest: false }));
  const beams = add(rays, new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, b = a + TAU / 24; return [0, 0, 0, Math.cos(a) * 1500, Math.sin(a) * 1500, 0, Math.cos(b) * 1500, Math.sin(b) * 1500, 0]; }).flat()), 3)), new MeshBasicMaterial({ color: '#35C2FF', depthTest: false, side: DoubleSide }));
  rays.position.y = -170;
  layer(20); const floor = add(back, area([[-2000, 0], [2000, 0], [2000, 2000], [-2000, 2000]]), new MeshBasicMaterial({ color: '#5A6690', depthTest: false }));
  const art = new Group(), flags = new Group(); back.add(art, flags);

  // Two strings of little flags; only their tips move.
  const F = 13, flagAt: [number, number][] = [], ropes = [[-250, -640, 60, -540], [-60, -545, 250, -650]];
  for (const [ax, ay, bx, by] of ropes) for (let i = 0; i < F; i++) { const q = (i + 0.5) / F; flagAt.push([ax + (bx - ax) * q, ay + (by - ay) * q + Math.sin(q * Math.PI) * 46]); }
  const flagPos = new Float32Array(flagAt.length * 9), flagTint = new Float32Array(flagAt.length * 9), flagMesh = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(flagPos, 3)).setAttribute('color', new BufferAttribute(flagTint, 3)), paint);
  layer(60); ropes.forEach(([ax, ay, bx, by]) => add(flags, ribbon(Array.from({ length: 14 }, (_, i) => { const q = i / 13; return [ax + (bx - ax) * q, ay + (by - ay) * q + Math.sin(q * Math.PI) * 46]; }), 4, false), ink('#FFFFFF')));
  flagMesh.renderOrder = 80; flagMesh.frustumCulled = false; flags.add(flagMesh);

  const tube = (to: Object3D, dots: number, per: number, half: number, from: number): Tube => {
    const n = (dots - 1) * per + 7, geo = (tint: boolean) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array((n - 1) * 18), 3)); if (tint) g.setAttribute('color', new BufferAttribute(new Float32Array((n - 1) * 18), 3)); return g; };
    layer(from);
    return { rim: add(to, geo(false), ink(INK)), skin: add(to, geo(true), paint), shine: add(to, geo(false), new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.32, depthTest: false, side: DoubleSide })), dots, per, half };
  };
  const arms = new Group(), torso = new Group(), hands = [new Group(), new Group()], fan = new Group(), face = new Group(), hat = new Group();
  larry.add(arms, torso, fan, face, hat);
  layer(4000); put(hands[0], [k(INK, 9, -4, 0, 16, -10), k(INK, 9, -4, 0, 19, 0), k(INK, 9, -4, 0, 16, 10)]); put(hands[1], [k(INK, 9, -4, 0, 16, -10), k(INK, 9, -4, 0, 19, 0), k(INK, 9, -4, 0, 16, 10)]);
  arms.add(hands[0], hands[1]);
  const left = tube(arms, 5, 5, THIN, 4010), right = tube(arms, 5, 5, THIN, 4020), body = tube(torso, 9, 5, HALF, 4030);
  layer(4100); put(fan, [R('#FFCC00', -40, -16, 80, 46, 10), E('#22223B', 0, 8, 17, 17)]);
  const blades = new Group(); fan.add(blades); blades.position.y = 8; put(blades, [0, 1, 2].map((i) => { const a = (i / 3) * TAU; return e('#8FA0C8', Math.cos(a) * 7, Math.sin(a) * 7, 7, 3.6, a); })); put(fan, [k('#FFFFFF', 3, -16, 8, 16, 8), k('#FFFFFF', 3, 0, -8, 0, 24)]);

  /** Fills a strip between two edges; `lo` and `hi` are how far the edges lie from the middle, in halves. */
  const fill = (m: Mesh, pts: Point[], grow: number, lo: number, hi: number, tint?: (far: number) => Color) => {
    const a = m.geometry.getAttribute('position') as BufferAttribute, v = a.array as Float32Array, c = tint && (m.geometry.getAttribute('color') as BufferAttribute), w = c && (c.array as Float32Array);
    let o = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1], h1 = p1.half + grow, h2 = p2.half + grow, col = tint?.(p1.far + 0.01);
      const x1 = p1.x + p1.nx * h1 * lo, y1 = p1.y + p1.ny * h1 * lo, x2 = p1.x + p1.nx * h1 * hi, y2 = p1.y + p1.ny * h1 * hi, x3 = p2.x + p2.nx * h2 * lo, y3 = p2.y + p2.ny * h2 * lo, x4 = p2.x + p2.nx * h2 * hi, y4 = p2.y + p2.ny * h2 * hi;
      v.set([x1, y1, 0, x2, y2, 0, x3, y3, 0, x3, y3, 0, x2, y2, 0, x4, y4, 0], o);
      if (w && col) for (let j = 0; j < 6; j++) { w[o + j * 3] = col.r; w[o + j * 3 + 1] = col.g; w[o + j * 3 + 2] = col.b; }
      o += 18;
    }
    a.needsUpdate = true; if (c) c.needsUpdate = true;
  };
  const drawTube = (u: Tube, dots: Dot[], wave: number, tint: (far: number) => Color) => {
    const pts = curve(dots, u.half, u.per);
    if (wave) pts.forEach((q, i) => { if (i < pts.length - 6) q.half *= 1 + Math.sin(t * 16 - i * 0.55) * wave; });
    fill(u.rim, pts, RIM, -1, 1); fill(u.skin, pts, 0, -1, 1, tint); fill(u.shine, pts.slice(0, -2).concat(pts.slice(-1), pts.slice(-1)), 0, 0.42, 0.72);
    return pts;
  };

  const bits: Bit[] = [], flies: Fly[] = [], actors = new Map<number, Actor>(), pows: { g: Group; t: number }[] = [];
  layer(6000);
  const starGeo = () => area(Array.from({ length: 10 }, (_, i) => star(0, 0, 9, 4).slice(i * 2, i * 2 + 2)));
  for (let i = 0; i < 44; i++) { const m = add(front, starGeo(), ink(['#FFCC00', '#FFFFFF', '#FF6FA8', '#7ED957', '#00E0FF'][i % 5])); m.visible = false; bits.push({ m, x: 0, y: 0, vx: 0, vy: 0, t: 9, long: 1, q: 0 }); }
  let nextBit = 0, nextLayer = 0;
  const burst = (x: number, y: number, n: number, hard = 1) => { for (let i = 0; i < n; i++) { const b = bits[nextBit++ % bits.length], a = Math.random() * TAU, s = (120 + Math.random() * 260) * hard; Object.assign(b, { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, t: 0, long: 0.5 + Math.random() * 0.4, q: Math.random() * TAU }); } };
  layer(5900);
  for (let i = 0; i < 4; i++) { const g = new Group(); front.add(g); g.visible = false; put(g, [{ ...R('#FFFFFF', 0, 0, 1, 1), pts: Array.from({ length: 22 }, (_, j) => { const a = (j / 22) * TAU, q = j % 2 ? 32 : 54; return [Math.cos(a) * q, Math.sin(a) * q] as [number, number]; }) }]); pows.push({ g, t: 9 }); }
  let nextPow = 0;

  const leave = (a: Actor) => { crowd.remove(a.g); drop(a.g); actors.delete(a.id); };
  const sync = (x: Target) => {
    let a = actors.get(x.id);
    if (!a) {
      const f = figure(x.kind, x.look, x.spot), g = new Group(), top = new Group();
      layer(1000 + (nextLayer++ % 200) * 12 + (x.kind === 'sign' ? -400 : 0)); put(g, f.body); put(top, f.top); g.add(top); crowd.add(g);
      if (x.kind === 'bird') g.scale.x = x.side; else if (x.kind !== 'sign') g.scale.x = -x.side;
      actors.set(x.id, (a = { id: x.id, kind: x.kind, side: x.side, g, top, hit: -1, x: x.x, y: x.y }));
    }
    a.x = x.x; a.y = x.y;
  };
  return {
    stage: { root, camera, attach: () => {} } as Stage,
    /** The ground line and the scale in pixels; `now` skips the glide. */
    size(w: number, h: number, ground: number, scale: number, now: boolean) {
      if (camera.right !== w || camera.bottom !== h) { camera.right = w; camera.bottom = h; camera.top = 0; camera.updateProjectionMatrix(); }
      cx = w / 2; goY = ground; goK = (w / 400) * scale; if (now) { gy = goY; k1 = goK; }
    },
    build(n: number) {
      if (n === place) return;
      place = n; const p1 = PLACE[n]; (field.material as MeshBasicMaterial).color.set(p1.sky); (beams.material as MeshBasicMaterial).color.set(p1.ray); (floor.material as MeshBasicMaterial).color.set(p1.ground);
      drop(art); layer(30); put(art, [...p1.back, r('#22223B', -900, -3, 1800, 5, 0)]);
      flagAt.forEach((_, i) => { const c = new Color(p1.flags[i % 4]); for (let j = 0; j < 3; j++) flagTint.set([c.r, c.g, c.b], i * 9 + j * 3); }); flagMesh.geometry.getAttribute('color').needsUpdate = true;
    },
    dress(faceId: string, hatId: string, tubeId: string) {
      if (wore === `${faceId} ${hatId} ${tubeId}`) return;
      wore = `${faceId} ${hatId} ${tubeId}`; bands = tubeOf(tubeId).bands.map((c) => new Color(c));
      drop(face); drop(hat); layer(4200); put(face, faceOf(faceId).marks()); layer(4210); put(hat, hatOf(hatId).marks());
    },
    toWorld: (x: number, y: number) => ({ x: (x - cx) / k1, y: (y - gy) / k1 }),
    where: (x: number, y: number) => ({ x: cx + x * k1, y: gy + y * k1 }),
    /** The top of the target flies away from the slap. */
    hit(x: Target, by: Dot, big: boolean) {
      const a = actors.get(x.id); if (!a) return;
      const vx = (by.x - by.px) * 60, vy = (by.y - by.py) * 60, len = Math.hypot(vx, vy) || 1, s = Math.min(760, Math.max(380, len));
      a.hit = 0; burst(x.x, x.y, big ? 16 : 8, big ? 1.4 : 1); shake = Math.max(shake, big ? 6 : 3); glad = 0.5;
      const w = pows[nextPow++ % pows.length]; w.t = 0; w.g.position.set(x.x, x.y, 0); w.g.rotation.z = Math.random() * 6;
      if (x.kind === 'balloon') { a.g.visible = false; return; }
      const g = new Group(); g.position.set(x.x, x.y, 0); g.scale.x = a.g.scale.x; while (a.top.children.length) g.add(a.top.children[0]);
      front.add(g); flies.push({ g, vx: (vx / len) * s * 0.7 + x.side * 60, vy: Math.min(-240, (vy / len) * s - 160), q: (vx < 0 ? -1 : 1) * (7 + Math.random() * 9), t: 0 });
    },
    oops(x: Target) { const a = actors.get(x.id); if (a) a.hit = 0; shake = 7; oopsy = 0.7; },
    cheer(n: number) { for (let i = 0; i < n; i++) burst((Math.random() - 0.5) * 340, -120 - Math.random() * 300, 1, 1.3); },
    clear() { for (const a of [...actors.values()]) leave(a); for (const f of flies.splice(0)) { front.remove(f.g); drop(f.g); } },
    frame(dt: number, l: Larry, targets: Target[] | null) {
      t += dt; shake = Math.max(0, shake - dt * 26); glad = Math.max(0, glad - dt); oopsy = Math.max(0, oopsy - dt);
      const q = 1 - Math.exp(-dt * 7); gy += (goY - gy) * q; k1 += (goK - k1) * q;
      world.position.set(cx + Math.sin(t * 91) * shake, gy + Math.cos(t * 77) * shake, 0); world.scale.setScalar(k1);
      rays.rotation.z = t * 0.05; blades.rotation.z = -t * (14 + l.blow * 30);
      flagAt.forEach(([x, y], i) => { const s = Math.sin(t * 4 + i * 0.8) * 6; flagPos.set([x - 11, y - 1, 0, x + 11, y - 1, 0, x + s, y + 27 - Math.abs(s) * 0.4, 0], i * 9); }); flagMesh.geometry.getAttribute('position').needsUpdate = true;
      const tint = (far: number) => bands[Math.floor(far) % bands.length], arm = bands[bands.length > 1 ? 1 : 0];
      for (const [u, d, h, s] of [[left, l.left, hands[0], -1], [right, l.right, hands[1], 1]] as const) {
        drawTube(u, d, 0.05, () => arm); const z = d[4], y = d[3]; h.position.set(z.x, z.y, 0); h.rotation.z = Math.atan2(z.y - y.y, z.x - y.x) + Math.sin(t * 13 + s) * 0.25;
      }
      const pts = drawTube(body, l.body, 0.05, tint), z = pts[pts.length - 1], neck = l.body[7], low = l.body[6], a = Math.atan2(l.body[8].y - low.y, l.body[8].x - low.x) + Math.PI / 2, pop = 1 + (glad > 0.35 ? (glad - 0.35) * 1.4 : 0);
      face.position.set(neck.x * 0.75 + low.x * 0.25, neck.y * 0.75 + low.y * 0.25, 0); face.rotation.z = a; face.scale.set(pop * (oopsy > 0 ? 0.9 : 1), pop * (oopsy > 0 ? 1.15 : 1), 1);
      hat.position.set(z.x - Math.sin(a) * -12, z.y + Math.cos(a) * 12, 0); hat.rotation.z = a + Math.sin(t * 7) * 0.06;
      if (targets) targets.forEach(sync);
      const live = new Set(targets?.map((x) => x.id));
      for (const c of [...actors.values()]) {
        if (c.hit < 0 && !live.has(c.id)) { leave(c); continue; }
        const walk = c.kind === 'hat' || c.kind === 'boss' || c.kind === 'granny';
        if (c.hit >= 0) {
          c.hit += dt; if (c.hit > 0.8) { leave(c); continue; }
          const u = c.hit;
          if (walk) { c.g.position.set(c.x + c.side * (u < 0.25 ? 14 * Math.sin((u / 0.25) * Math.PI) : (u - 0.25) * 420), c.y - Math.abs(Math.sin(u * 16)) * 12, 0); c.g.rotation.z = u < 0.25 ? c.side * 0.22 * Math.sin((u / 0.25) * Math.PI) : Math.sin(u * 30) * 0.08; }
          else { c.g.position.set(c.x + (c.kind === 'sign' ? Math.sin(u * 40) * 10 * (0.8 - u) : 0), c.y + (c.kind === 'sign' ? u * u * 700 : 0), 0); }
        } else { c.g.position.set(c.x, c.y, 0); if (walk) c.g.rotation.z = Math.sin(t * 9 + c.id) * 0.05; else if (c.kind === 'sign') c.top.rotation.z = Math.sin(t * 3 + c.id) * 0.14; else if (c.kind === 'bird') c.g.rotation.z = Math.sin(t * 12) * 0.12; else c.g.rotation.z = Math.sin(t * 2.4 + c.id) * 0.12; }
      }
      for (const f of [...flies]) { f.t += dt; f.vy += 900 * dt; f.g.position.x += f.vx * dt; f.g.position.y += f.vy * dt; f.g.rotation.z += f.q * dt; const s = 1 + f.t * 0.5; f.g.scale.set(Math.sign(f.g.scale.x) * s, s, 1); if (f.t > 1.6) { front.remove(f.g); drop(f.g); flies.splice(flies.indexOf(f), 1); } }
      for (const b of bits) { b.t += dt; b.m.visible = b.t < b.long; if (!b.m.visible) continue; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.m.position.set(b.x, b.y, 0); b.m.rotation.z = b.q + b.t * 9; b.m.scale.setScalar(1.3 * (1 - b.t / b.long) + 0.2); }
      for (const w of pows) { w.t += dt; w.g.visible = w.t < 0.16; if (w.g.visible) w.g.scale.setScalar(0.5 + w.t * 5); }
    },
  };
}
