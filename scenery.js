// This world's OWN models, built in code: the courtyard, one figure, the bell, the pillar, the bench, the pad, the mat.
// There is nothing about Kepta in this file, on purpose: an item is used only where it matters, and everything else is
// the world's. What index.html needs from here are the targets and places at the end (`at` and `down`).
// Every target's own frame is +Z forward, +Y up, like an item's points.

export function buildScenery(THREE) {
  const root = new THREE.Group();
  const C = { coat: 0x1f5450, coatDark: 0x173f3c, trousers: 0x2c3138, shoe: 0x1b1d21, wood: 0xd8b48a, walnut: 0x5a4032, brass: 0xc7973a, stone: 0xe3ded2, wall: 0xc9c9bf, mat: 0x2f6f73, matEdge: 0xe8c872, leaf: 0x55756a, leafFar: 0x83a19a, haze: 0xd7e4e2 };
  const mats = new Map();
  const mat = (color) => { if (!mats.has(color)) mats.set(color, new THREE.MeshLambertMaterial({ color })); return mats.get(color); }; // matte and cheap: headsets draw everything twice
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); parent.add(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /** A rounded limb from a to b. */
  const limb = (parent, a, b, r, material) => { const m = add(parent, new THREE.CapsuleGeometry(r, a.distanceTo(b), 6, 18), material); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; };
  const lathe = (parent, profile, material, x = 0, y = 0, z = 0, seg = 48) => add(parent, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), seg), material, x, y, z);
  const place = (parent, x, y, z, yaw = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.y = yaw; parent.add(o); return o; };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // ---- sky, ground, wall, trees (all seeded: the same courtyard every time) ----
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const sky = new THREE.SphereGeometry(60, 32, 16), tint = new Float32Array(sky.attributes.position.count * 3), hi = new THREE.Color(0x8fb6c4), lo = new THREE.Color(C.haze), mix = new THREE.Color();
  for (let i = 0; i < sky.attributes.position.count; i++) mix.copy(lo).lerp(hi, Math.min(1, Math.max(0, sky.attributes.position.getY(i) / 34))).toArray(tint, i * 3);
  sky.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  add(root, sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })).renderOrder = 2; // drawn last, only where nothing covers it
  const paving = canvas(1024, 1024, (g, w) => {
    g.fillStyle = '#a3aeaa'; g.fillRect(0, 0, w, w);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = Math.round(rnd() * 12); g.fillStyle = `rgb(${184 + k},${193 + k},${188 + k})`; g.beginPath(); g.roundRect(x * s + 4, y * s + 4, s - 8, s - 8, 10); g.fill(); }
  });
  paving.wrapS = paving.wrapT = THREE.RepeatWrapping; paving.repeat.set(8, 8);
  const ground = add(root, new THREE.CircleGeometry(12, 64), new THREE.MeshLambertMaterial({ map: paving })); ground.renderOrder = 1; ground.rotation.x = -Math.PI / 2;
  const back = new THREE.Group(); root.add(back);
  const ring = (r0, r1, height, y, color) => { const shape = new THREE.Shape(); shape.absarc(0, 0, r1, 0.12, Math.PI - 0.12, false); shape.absarc(0, 0, r0, Math.PI - 0.12, 0.12, true); const m = add(back, new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 48 }), mat(color), 0, y, 0); m.rotation.x = -Math.PI / 2; };
  ring(5.6, 5.85, 1.05, 0, C.wall); ring(5.52, 5.93, 0.09, 1.05, C.stone);
  for (const [radius, count, color, size] of [[7, 11, C.leaf, 1], [9.5, 14, C.leafFar, 1.35]]) for (let i = 0; i < count; i++) {
    const a = Math.PI * (0.06 + (0.88 * (i + 0.5 + (rnd() - 0.5) * 0.7)) / count), h = (2 + rnd() * 1.3) * size, r = (0.36 + rnd() * 0.14) * size;
    lathe(back, [[0, 0], [r * 0.7, h * 0.08], [r, h * 0.28], [r * 0.72, h * 0.62], [r * 0.25, h * 0.92], [0, h]], mat(color), Math.cos(a) * radius, 0.1, -Math.sin(a) * radius, 14);
  }

  // ---- soft contact shadows: no shadow maps, so they cost the same in a headset ----
  const blob = canvas(128, 128, (g, w) => { const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); d.addColorStop(0, 'rgba(20,34,36,.62)'); d.addColorStop(0.5, 'rgba(20,34,36,.3)'); d.addColorStop(1, 'rgba(20,34,36,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); });
  const shade = new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const shadow = (parent, x, z, w, d = w, y = 0.004) => { const m = add(parent, new THREE.PlaneGeometry(w, d), shade, x, y, z); m.rotation.x = -Math.PI / 2; return m; };

  // ---- the figure. Its frame: +Z is the way it faces, +X its left ----
  const figure = new THREE.Group(); figure.position.set(-0.75, 0, -0.1); figure.rotation.y = THREE.MathUtils.degToRad(72); root.add(figure);
  shadow(figure, 0, 0.02, 0.95);
  for (const x of [-0.085, 0.085]) { limb(figure, V(x, 0.12, 0), V(x, 0.78, 0), 0.062, mat(C.trousers)); add(figure, new THREE.SphereGeometry(0.07, 20, 12), mat(C.shoe), x, 0.045, 0.035).scale.set(0.85, 0.62, 1.5); }
  const coat = lathe(figure, [[0, 0.64], [0.205, 0.64], [0.2, 0.7], [0.172, 0.95], [0.178, 1.18], [0.172, 1.3], [0.12, 1.385], [0.052, 1.42], [0, 1.42]], mat(C.coat)); coat.scale.z = 0.76;
  const belt = add(figure, new THREE.TorusGeometry(0.174, 0.013, 10, 48), mat(C.walnut), 0, 0.97, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.78, 1);
  limb(figure, V(0, 1.38, 0), V(0, 1.49, 0.004), 0.044, mat(C.wood));
  const collar = add(figure, new THREE.TorusGeometry(0.056, 0.017, 10, 32), mat(C.coatDark), 0, 1.41, 0); collar.rotation.x = Math.PI / 2;
  const HEAD = V(0, 1.6, 0.008), R = V(0.108, 0.132, 0.112);
  add(figure, new THREE.SphereGeometry(1, 40, 28), mat(C.wood), HEAD.x, HEAD.y, HEAD.z).scale.copy(R);
  for (const x of [-0.04, 0.04]) add(figure, new THREE.SphereGeometry(0.0115, 14, 10), mat(C.shoe), x, HEAD.y + 0.012, HEAD.z + 0.104);
  add(figure, new THREE.SphereGeometry(0.017, 16, 12), mat(0xc99c70), 0, HEAD.y - 0.018, HEAD.z + 0.114);
  // The cap's opening is about 9.5 cm in radius at its attach point. The head is just narrower than that 7.3 cm above its centre.
  const headTop = place(figure, HEAD.x, HEAD.y + 0.073, HEAD.z);

  /** A closed hand round its own origin. `side` is +1 for the left hand. 'grip': round an upright grip 7 cm wide whose
   *  front leans back towards its foot, palm outside and fingertips on the near side. 'strap': round a strap that runs front to back. */
  const fist = (target, side, holds) => {
    const h = new THREE.Group(), skin = mat(C.wood), x = (v) => side * v; target.add(h);
    const chain = (r, ...pts) => { for (let i = 1; i < pts.length; i++) limb(h, pts[i - 1], pts[i], r, skin); };
    if (holds === 'grip') {
      add(h, new THREE.SphereGeometry(0.036, 24, 18), skin, x(0.057), -0.01, -0.008).scale.set(0.58, 1.12, 1.4);
      for (let i = 0; i < 4; i++) { const y = -0.015 + (i - 1.5) * 0.019, front = 0.051 + 0.3 * y; chain(0.0108, V(x(0.05), y, 0.006), V(x(0.047), y, front), V(x(-0.044), y, front), V(x(-0.047), y, front - 0.034)); }
      chain(0.0115, V(x(0.052), 0.02, -0.035), V(x(0.03), 0.032, -0.057), V(x(-0.032), 0.032, -0.057)); // the thumb, round the back
    } else {
      add(h, new THREE.SphereGeometry(0.034, 20, 16), skin, x(0.006), 0.012, 0).scale.set(0.8, 1.05, 1.15);
      for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.018; chain(0.0095, V(x(0.024), 0, z), V(x(0.012), -0.024, z), V(x(-0.018), -0.02, z), V(x(-0.024), 0.004, z)); }
    }
  };
  const hand = place(figure, 0.28, 1.22, 0.42), carryHand = place(figure, -0.315, 0.82, 0.06);
  fist(hand, 1, 'grip'); fist(carryHand, -1, 'strap');
  const arm = (shoulder, elbow, wrist) => { limb(figure, shoulder, elbow, 0.05, mat(C.coat)); limb(figure, elbow, wrist, 0.041, mat(C.coat)); limb(figure, wrist.clone().lerp(elbow, 0.06), wrist, 0.047, mat(C.coatDark)); };
  arm(V(0.172, 1.31, 0), V(0.34, 1.08, 0.12), V(0.336, 1.19, 0.352));
  arm(V(-0.172, 1.31, 0), V(-0.268, 1.07, -0.035), V(-0.33, 0.895, 0.035));

  // ---- the bell, straight ahead of the blaster ----
  const BELL = V(0.28, 1.62, 2.1), post = 2.62;
  shadow(figure, BELL.x, post, 0.62); shadow(figure, BELL.x, BELL.z, 0.5);
  add(figure, new THREE.CylinderGeometry(0.17, 0.2, 0.09, 32), mat(C.stone), BELL.x, 0.045, post);
  add(figure, new THREE.CylinderGeometry(0.038, 0.046, 1.86, 20), mat(C.walnut), BELL.x, 1.0, post);
  limb(figure, V(BELL.x, 1.84, post + 0.1), V(BELL.x, 1.84, BELL.z - 0.12), 0.034, mat(C.walnut));
  limb(figure, V(BELL.x, 1.45, post), V(BELL.x, 1.8, post - 0.28), 0.022, mat(C.walnut));
  const swing = new THREE.Group(); swing.position.copy(BELL); swing.position.y = 1.81; figure.add(swing);
  limb(swing, V(0, 0, 0), V(0, -0.2, 0), 0.009, mat(C.shoe));
  const brass = new THREE.MeshStandardMaterial({ color: C.brass, roughness: 0.34, metalness: 0.35, side: THREE.DoubleSide });
  lathe(swing, [[0, 0], [0.04, -0.004], [0.074, -0.035], [0.09, -0.1], [0.102, -0.19], [0.13, -0.27], [0.165, -0.315], [0.168, -0.33], [0.15, -0.33], [0.12, -0.28]], brass, 0, -0.2, 0);
  limb(swing, V(0, -0.24, 0), V(0, -0.5, 0), 0.008, mat(C.shoe)); add(swing, new THREE.SphereGeometry(0.03, 18, 14), mat(C.shoe), 0, -0.53, 0);
  let angle = 0, speed = 0;
  const tmp = new THREE.Vector3();
  const bell = {
    /** True when a world position is inside the bell. Uses the bell at rest, so a swing never makes a straight shot miss. */
    hit: (world) => { figure.worldToLocal(tmp.copy(world)); const y = tmp.y - BELL.y; return y < 0.02 && y > -0.36 && Math.hypot(tmp.x - BELL.x, tmp.z - BELL.z) < 0.1 + Math.max(0, -y - 0.15) * 0.38; },
    ring: () => { speed += 2.6; },
    update: (dt) => { speed += (-32 * Math.sin(angle) - 1.5 * speed) * dt; angle += speed * dt; if (Math.abs(angle) + Math.abs(speed) < 0.002) angle = speed = 0; swing.rotation.x = -angle; },
    get angle() { return angle; },
  };
  // ---- the world's own words: a sign on the bell post. It faces the visitor, and it is a mesh, not a sprite ----
  figure.updateMatrixWorld(true);
  const at = root.worldToLocal(figure.localToWorld(V(BELL.x, 0.86, post)));
  const sign = new THREE.Group(); sign.position.set(at.x, at.y, at.z + 0.062); root.add(sign);
  add(sign, new THREE.BoxGeometry(0.64, 0.25, 0.024), mat(C.walnut));
  const words = canvas(1024, 400, (g, w, h) => { g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#23413f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 150px Georgia, "Times New Roman", serif'; g.fillText('Ring the bell', w / 2, h / 2 + 8, w - 90); });
  add(sign, new THREE.PlaneGeometry(0.6, 0.234), new THREE.MeshBasicMaterial({ map: words, toneMapped: false }), 0, 0, 0.0135);

  // ---- the places ----
  shadow(root, -1.5, 0.75, 0.62);                                                    // the pillar, for one keepsake
  lathe(root, [[0, 0], [0.19, 0], [0.19, 0.07], [0.135, 0.11], [0.118, 0.5], [0.126, 0.86], [0.17, 0.9], [0.17, 0.95], [0, 0.95]], mat(C.stone), -1.5, 0, 0.75);
  lathe(root, [[0.11, 0], [0.124, 0.004], [0.122, 0.014], [0.09, 0.026], [0, 0.028]], mat(C.coat), -1.5, 0.95, 0.75);
  add(root, new THREE.CylinderGeometry(0.72, 0.74, 0.035, 48), mat(C.stone), -1.55, 0.0175, -1.7);     // the pad, for a vehicle
  shadow(root, -1.55, -1.7, 1.75);
  const bench = new THREE.Group(); bench.position.set(0.3, 0, -1.3); root.add(bench); shadow(bench, 0, 0, 1.6, 0.8);
  for (const z of [-0.1, 0.1]) add(bench, new THREE.BoxGeometry(1.2, 0.04, 0.17), mat(C.walnut), 0, 0.43, z);
  for (const x of [-0.46, 0.46]) add(bench, new THREE.BoxGeometry(0.08, 0.41, 0.32), mat(C.walnut), x, 0.205, 0);
  const matTop = add(root, new THREE.CylinderGeometry(0.52, 0.52, 0.012, 64), mat(C.mat), 0.5, 0.008, 1.3);  // the mat, for a visitor's item
  for (const r of [0.47, 0.5]) { const e = add(matTop, new THREE.TorusGeometry(r, 0.006, 8, 64), mat(C.matEdge), 0, 0.006, 0); e.rotation.x = Math.PI / 2; }

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1); sun.position.set(2.2, 4.2, 4.5); root.add(sun, sun.target);
  root.add(new THREE.HemisphereLight(0xe9f4f6, 0x8b8f80, 1.9));

  return {
    root, bell, haze: C.haze,
    // Targets for an item's points (+Z forward, +Y up).
    at: { hand, headTop, carryHand },
    // Where things are set down: the spot is the middle of the underside. `handheld`, `wearable` and `prop` are for stand-ins
    // (and for items without the point they need), clear of the figure and the line of fire.
    down: {
      keepsake: place(root, -1.5, 0.978, 0.75), vehicle: place(root, -1.55, 0.036, -1.7),
      handheld: place(root, 1.65, 0, -1.65), wearable: place(bench, -0.32, 0.45, 0), prop: place(bench, 0.32, 0.45, 0),
      visitor: place(root, 0.5, 0.016, 1.3),
      more: [0, 1, 2, 3].map((i) => place(root, -0.6 + 1.1 * i, 0, -3)),
    },
  };
}
