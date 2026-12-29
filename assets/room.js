// The room: every shape and texture is generated here. Metres throughout. Draws only when something changes.
export async function start(root, S0, hooks) {
  const T = await import('three'), { RoundedBoxGeometry: RB } = await import('three/addons/geometries/RoundedBoxGeometry.js'), { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = innerWidth < 760;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio, phone ? 1.75 : 2);
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true;
  const S = new T.Scene(), pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const cam = new T.PerspectiveCamera(26, 1, .1, 60);
  const seed = (s) => () => (s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), ((s ^ s >>> 14) >>> 0) / 4294967296);
  const rnd = seed(11), N = 128, G = Float32Array.from({ length: N * N }, rnd), sm = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, p) => { p = p || N; const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b), g = (i, j) => G[((j % p + p) % p) * N + (i % p + p) % p]; return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v; };
  const fbm = (x, y, p) => { let s = 0, k = .5; for (let i = 0; i < 4; i++) { s += noise(x, y, p) * k; x *= 2; y *= 2; p *= 2; if (p > N) p = N; k *= .5; } return s; };
  const paint = (w, h, fn, rgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const v = fn(x / w, y / h); d.data[i] = v[0]; d.data[i + 1] = v[1]; d.data[i + 2] = v[2]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); if (rgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const q = phone ? 256 : 512;
  const woodTone = (u, v, seam) => { const g = fbm(u * 4, v * 32, 32), r = Math.sin((g * 7 + v * 10) * 6.28) * .5 + .5, k = .74 + g * .34 + r * .1; return seam ? k * seam : k; };
  const wood = paint(q, q, (u, v) => { const k = woodTone(u, v); return [112 * k, 80 * k, 58 * k]; }, true);
  const plank = paint(q * 2, q * 2, (u, v) => { const r = Math.floor(v * 8), x = u + r * .37, b = Math.floor(x * 3), tone = .86 + G[r * 7 + (b % 3) * 3] * .24, e = Math.min((v * 8) % 1, 1 - (v * 8) % 1) < .012 || (x * 3) % 1 < .004 ? .55 : 1, k = woodTone(u, v) * tone * e; return [150 * k, 118 * k, 90 * k]; }, true);
  const weave = paint(q, q, (u, v) => { const a = Math.sin(u * 6.28 * 48) * Math.sin(v * 6.28 * 48), n = fbm(u * 32, v * 32, 32); const k = 95 + a * 34 + n * 110; return [k, k, k]; }); weave.repeat.set(2, 2);
  const stone = {}; const mkStone = (id) => stone[id] || (stone[id] = paint(q * 2, q * 2, (u, v) => { const P = { w: [[238, 235, 230], [150, 146, 142]], b: [[122, 88, 72], [226, 204, 184]], k: [[30, 29, 30], [186, 170, 150]] }[id], f = fbm(u * 4, v * 4, 4), a = Math.pow(1 - Math.abs(Math.sin((u + v + f * 1.7) * 6.28)), 9), b2 = Math.pow(1 - Math.abs(Math.sin((u * 2 - v + fbm(u * 8, v * 8, 8) * 1.4) * 6.28)), 16) * .55, k = Math.min(1, a + b2) * .85, c = .92 + fbm(u * 8, v * 8, 8) * .14; return P[0].map((x, i) => (x * c) * (1 - k) + P[1][i] * k); }, true));
  const fab = new T.MeshPhysicalMaterial({ roughness: .92, bumpMap: weave, bumpScale: 1.6, sheen: .35, sheenRoughness: .5, envMapIntensity: .45 });
  const fab2 = new T.MeshPhysicalMaterial({ roughness: .9, bumpMap: weave, bumpScale: 1.4, sheen: .6, sheenRoughness: .5, envMapIntensity: .6 });
  const wal = new T.MeshStandardMaterial({ map: wood, roughness: .5, envMapIntensity: .7 }), rugM = new T.MeshStandardMaterial({ color: '#a8977f', roughness: 1, bumpMap: weave, bumpScale: 3 }), linen = new T.MeshStandardMaterial({ color: '#e4ddd2', roughness: .95, bumpMap: weave, bumpScale: .5 }), black = new T.MeshStandardMaterial({ color: '#171412', roughness: .35 });
  const top = new T.MeshPhysicalMaterial({ roughness: .16, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: .8 });
  const cols = { berry: ['#4a0a1e', '#b98f76', '#8a3a52'], ivory: ['#e4dccd', '#6e4a35', '#fff6e8'], sand: ['#a78e70', '#5d3323', '#f0dcc0'], grey: ['#83868a', '#3f4244', '#e6e9ec'], olive: ['#4c5138', '#d8cdb8', '#a9b088'], cocoa: ['#5a3826', '#d9c3a4', '#c99b78'] };

  // room shell
  const shell = new T.Group(), items = new T.Group(); S.add(shell, items);
  const mesh = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || items).add(o); return o; };
  const H = 2.45, unit = new T.BoxGeometry(1, 1, 1), wallM = new T.MeshStandardMaterial({ color: '#ddd3c4', roughness: .95 }), floorM = new T.MeshStandardMaterial({ map: plank, roughness: .42, envMapIntensity: .5 });
  const floor = mesh(unit, floorM, 0, -.06, 0, shell), back = mesh(unit, new T.MeshStandardMaterial({ map: wood, color: '#6b5144', roughness: .8 }), 0, H / 2, 0, shell), side = mesh(unit, wallM, 0, H / 2, 0, shell); floor.castShadow = false;
  const slats = new T.InstancedMesh(unit, wal, 80); slats.castShadow = slats.receiveShadow = true; shell.add(slats);          // instancing: the walnut wall
  const mould = new T.InstancedMesh(unit, wallM, 16); mould.castShadow = mould.receiveShadow = true; shell.add(mould);
  const strip = mesh(unit, new T.MeshStandardMaterial({ color: '#000', emissive: '#ffc58a', emissiveIntensity: 3 }), 0, H - .02, 0, shell); strip.castShadow = false;   // emissive cove light
  const cove = new T.PointLight('#ffbe85', 3, 7, 1.7); shell.add(cove);
  const lamp = new T.Group(); shell.add(lamp); const shadeM = new T.MeshStandardMaterial({ color: '#e8d3b4', emissive: '#ffb469', emissiveIntensity: .5, side: T.DoubleSide, roughness: .9 });
  const shade = mesh(new T.CylinderGeometry(.17, .23, .34, 40, 1, true), shadeM, 0, 1.5, 0, lamp); shade.castShadow = false; mesh(new T.CylinderGeometry(.018, .07, 1.35, 24), wal, 0, .68, 0, lamp); const glow = new T.PointLight('#ffb067', 0, 6, 1.6); glow.position.y = 1.45; lamp.add(glow);
  const sun = new T.DirectionalLight('#fff0dd', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 5; S.add(sun, sun.target);
  const O = new T.Object3D(), put = (im, i, x, y, z, a, b, c, ry, rx) => { O.position.set(x, y, z); O.scale.set(a, b, c); O.rotation.set(rx || 0, ry || 0, 0); O.updateMatrix(); im.setMatrixAt(i, O.matrix); };
  let D = { ...S0 };
  const room = () => { const { w, d } = D; floor.scale.set(w, .12, d); plank.repeat.set(w / 3.2, d / 3.2); back.scale.set(w + .1, H, .1); back.position.z = -d / 2 - .05; side.scale.set(.1, H, d); side.position.x = -w / 2 - .05;
    const n = Math.min(80, Math.floor(w / .105)); slats.count = n; for (let i = 0; i < n; i++) put(slats, i, -w / 2 + (i + .5) * w / n, H / 2 - .05, -d / 2 + .018, .055, H - .1, .036); slats.instanceMatrix.needsUpdate = true;
    const p = Math.max(2, Math.round(d / 1.5)), pw = d / p; mould.count = p * 4; for (let i = 0; i < p; i++) { const z = -d / 2 + (i + .5) * pw, x = -w / 2 + .012, hw = pw / 2 - .14; put(mould, i * 4, x, 2.15, z, .024, .035, hw * 2); put(mould, i * 4 + 1, x, .4, z, .024, .035, hw * 2); put(mould, i * 4 + 2, x, 1.275, z - hw, .024, 1.785, .035); put(mould, i * 4 + 3, x, 1.275, z + hw, .024, 1.785, .035); } mould.instanceMatrix.needsUpdate = true;
    strip.scale.set(w, .025, .03); strip.position.z = -d / 2 + .06; cove.position.set(0, H - .25, -d / 2 + .5); lamp.position.set(w / 2 - .32, 0, -d / 2 + .34);
    const r = Math.max(w, d) * .75 + .6; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: 24 }); sun.shadow.camera.updateProjectionMatrix(); sun.position.set(w * .5 + 3.4, 5, d * .25 + 1); };

  const rb = (w, h, d, r) => new RB(w, h, d, phone ? 4 : 6, Math.min(r, w / 2, h / 2, d / 2) * .98);
  let parts = [];
  const add = (g, m, x, y, z, ry, rx) => { const o = mesh(g, m, x, y, z); o.rotation.set(rx || 0, ry || 0, 0); o.userData.y = y; parts.push(o); return o; };
  const clear = () => { items.children.slice().forEach((o) => { if (o.geometry !== unit) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); items.remove(o); }); parts = []; };
  const rug = (x, z, w, d) => { const o = add(rb(w, .02, d, .01), rugM, x, .011, z); o.castShadow = false; };
  const build = { sofa() { const { w, d, a } = D, b = hooks.sofaSide(D), X = -w / 2 + .05, Z = -d / 2 + .08, dp = 1;
      rug(X + a * .56, Z + b * .72, Math.min(a * .82, w - 1), Math.min(b * .8 + .5, d - 1));
      const n = Math.max(2, Math.round(a / .95)), u = a / n, m = Math.max(1, Math.round((b - dp) / .95)), v = (b - dp) / m;
      for (let i = 0; i < n; i++) { const x = X + (i + .5) * u; add(rb(u - .012, .26, dp, .1), fab, x, .2, Z + dp / 2); add(rb(u - .02, .2, dp - .2, .09), fab, x, .4, Z + dp / 2 + .1); if (i) add(rb(u - .06, .46, .27, .12), fab, x, .67, Z + .16, 0, -.1); }
      for (let i = 0; i < m; i++) { const z = Z + dp + (i + .5) * v; add(rb(dp, .26, v - .012, .1), fab, X + dp / 2, .2, z); add(rb(dp - .2, .2, v - .02, .09), fab, X + dp / 2 + .1, .4, z); }
      const bn = m + 1, bv = b / bn; for (let i = 0; i < bn; i++) { const o = add(rb(.27, .46, bv - .06, .12), fab, X + .16, .67, Z + (i + .5) * bv); o.rotation.z = .1; }
      add(rb(.24, .42, dp, .11), fab, X + a - .1, .36, Z + dp / 2);
      [[X + .5, Z + .42, .6], [X + a - .45, Z + .38, -.3], [X + .42, Z + b - .5, 1.3]].forEach((p) => add(rb(.46, .4, .15, .07), fab2, p[0], .68, p[1], p[2], -.28));
      const cx = X + dp + (a - dp) * .5, cz = Z + dp + Math.max(.62, (b - dp) * .55); add(new T.CylinderGeometry(.42, .42, .045, 64), top, cx, .36, cz); add(new T.CylinderGeometry(.24, .27, .34, 48), wal, cx, .17, cz); add(new T.CylinderGeometry(.27, .27, .04, 56), wal, cx + .55, .47, cz + .14); add(new T.CylinderGeometry(.13, .16, .45, 40), black, cx + .55, .225, cz + .14); },
    dine() { const L = hooks.tableLen(D.n), W = 1.05; rug(0, 0, Math.min(L + 1.3, D.w - .4), Math.min(W + 1.7, D.d - .4));
      const s = new T.Shape(), r = .42, x = L / 2, y = W / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, 0); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, 0); s.quadraticCurveTo(-x, -y, -x + r, -y);
      const g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 4, curveSegments: 24 }); g.rotateX(-Math.PI / 2); add(g, top, 0, .72, 0);
      for (const k of [-1, 1]) add(rb(.16, .7, .62, .07), wal, k * (L / 2 - .5), .36, 0); add(rb(L - 1, .09, .1, .03), wal, 0, .62, 0);
      const P = []; const sd = (D.n - 2) / 2, step = (L - .5) / sd; for (let i = 0; i < sd; i++) for (const k of [-1, 1]) P.push([-(L - .5) / 2 + (i + .5) * step, k * (W / 2 + .2), k > 0 ? 0 : Math.PI]); P.push([L / 2 + .22, 0, Math.PI / 2], [-L / 2 - .22, 0, -Math.PI / 2]);
      const n = P.length, seat = new T.InstancedMesh(rb(.5, .12, .5, .055), fab, n), bk = new T.InstancedMesh(rb(.52, .34, .09, .044), fab, n), leg = new T.InstancedMesh(new T.CylinderGeometry(.016, .012, .42, 10), wal, n * 4);   // instancing: every chair in three draw calls
      P.forEach((p, i) => { const c = Math.cos(p[2]), s2 = Math.sin(p[2]), at = (x, z) => [p[0] + x * c + z * s2, p[1] - x * s2 + z * c]; let a = at(0, 0); put(seat, i, a[0], .46, a[1], 1, 1, 1, p[2]); a = at(0, .23); put(bk, i, a[0], .7, a[1], 1, 1, 1, p[2]); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach((l, j) => { a = at(...l); put(leg, i * 4 + j, a[0], .21, a[1], 1, 1, 1, 0); }); });
      for (const o of [seat, bk, leg]) { o.castShadow = o.receiveShadow = true; o.userData.y = 0; items.add(o); parts.push(o); }
      add(new T.LatheGeometry([[0, 0], [.07, .01], [.11, .1], [.07, .22], [.04, .27], [.05, .3]].map((p) => new T.Vector2(...p)), 40), black, 0, .76, 0); },
    bed() { const w = D.b + .2, Z = -D.d / 2 + .1; rug(0, Z + 1.5, Math.min(w + 1.2, D.w - .3), Math.min(1.9, D.d - .4));
      const n = Math.round((w + .5) / .19), u = (w + .5) / n; for (let i = 0; i < n; i++) add(rb(u - .008, .98, .17, .08), fab, -(w + .5) / 2 + (i + .5) * u, .62, Z + .06);
      add(rb(w, .3, 2.12, .1), fab, 0, .2, Z + 1.18); add(rb(D.b, .22, 2, .09), linen, 0, .43, Z + 1.16); add(rb(D.b + .1, .13, 1.32, .06), linen, 0, .5, Z + 1.52); add(rb(D.b + .14, .05, .5, .025), fab2, 0, .575, Z + 1.75);
      for (const k of [-1, 1]) { add(rb(D.b / 2 - .1, .17, .46, .08), linen, k * D.b / 4, .62, Z + .45, 0, -.35); add(rb(.42, .34, .13, .06), fab2, k * .24, .7, Z + .62, 0, -.4); if ((D.w - w) / 2 > .5) { add(rb(.46, .42, .42, .04), wal, k * (w / 2 + .3), .25, Z + .32); add(new T.CylinderGeometry(.09, .12, .2, 32, 1, true), shadeM, k * (w / 2 + .3), .72, Z + .3).castShadow = false; add(new T.CylinderGeometry(.03, .05, .17, 20), black, k * (w / 2 + .3), .54, Z + .3); } } } };
  let pop = 0; const paintIt = () => { const c = cols[D.f]; fab.color.set(c[0]); fab2.color.set(c[1]); fab.sheenColor = new T.Color(c[2]); top.map = mkStone(D.t); top.needsUpdate = true; };
  const make = (p) => { clear(); room(); build[D.k](); top.map && top.map.repeat.set(D.k === 'dine' ? .5 : 1, D.k === 'dine' ? .5 : 1); if (p && !calm) pop = .001; };

  // camera: always fits the room to the frame
  let W = 1, Hh = 1, yaw = .72, ty = .72, dist = 10, td = 10, drag = null, eve = S0.e ? 1 : 0, te = eve, raf = 0, last = 0, hold = false, seen = true, slow = 0; const v = new T.Vector3();
  const aim = (d) => { const p = .5; cam.position.set(Math.sin(yaw) * Math.cos(p) * d, .75 + Math.sin(p) * d, Math.cos(yaw) * Math.cos(p) * d); cam.lookAt(0, .8, 0); cam.updateMatrixWorld(); };
  const fit = () => { let a = 3, b = 60; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; aim(m); let ok = true; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, H]) { if (y && x > 0 && z > 0) continue; v.set(x * D.w / 2, y, z * D.d / 2).project(cam); if (Math.abs(v.x) > .95 || v.y > .93 || v.y < -.86) ok = false; } ok ? b = m : a = m; } return b; };
  const size = () => { W = root.clientWidth; Hh = root.clientHeight; R.setPixelRatio(dpr); R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); td = fit(); dist = td; ask(); };
  const ease = (t) => t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const draw = (now) => { raf = 0; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; const k = calm ? 1 : Math.min(1, dt * 7);
    yaw += (ty - yaw) * k; eve += (te - eve) * (calm ? 1 : Math.min(1, dt * 3)); if (!hold) { td = fit(); dist += (td - dist) * k; }
    if (pop) { pop += dt; const n = parts.length; let done = true; parts.forEach((o, i) => { const t = (pop - i / n * .7) / .5, e = t <= 0 ? .001 : ease(Math.min(1, t)); if (t < 1) done = false; o.scale.setScalar(o.isInstancedMesh ? 1 : Math.max(.001, e)); o.position.y = o.userData.y + (o.isInstancedMesh ? (1 - Math.min(1, Math.max(0, t))) ** 2 * 1.2 : (1 - Math.min(1, Math.max(0, t))) ** 2 * .7); o.visible = t > 0; }); if (done) { pop = 0; } }
    sun.intensity = 3.4 - eve * 3.05; S.environmentIntensity = .34 - eve * .17; glow.intensity = eve * 10; cove.intensity = .8 + eve * 7; shadeM.emissiveIntensity = .35 + eve * 2.4; strip.material.emissiveIntensity = 2 + eve * 5;
    aim(dist); R.render(S, cam); root.classList.add('is-ready'); hooks.place(at);
    if (pop && dt > .045) { if (++slow > 14 && dpr > 1) { dpr = 1; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    if (pop || Math.abs(ty - yaw) > .0008 || Math.abs(te - eve) > .003 || (!hold && Math.abs(td - dist) > .004)) ask(); else last = 0; };
  const ask = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); };
  const at = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; };
  R.domElement.setAttribute('aria-hidden', 'true'); root.prepend(R.domElement); paintIt(); make(1); size(); new ResizeObserver(size).observe(root);
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; last = 0; ask(); }).observe(root); document.addEventListener('visibilitychange', () => { last = 0; ask(); });
  R.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); seen = false; root.classList.remove('is-ready'); });
  root.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || drag) return; drag = { id: e.pointerId, x: e.clientX, y: ty }; root.setPointerCapture(e.pointerId); });
  root.addEventListener('pointermove', (e) => { if (drag && drag.id === e.pointerId) { ty = Math.max(.12, Math.min(1.4, drag.y - (e.clientX - drag.x) / W * 2.4)); ask(); } });
  for (const k of ['pointerup', 'pointercancel']) root.addEventListener(k, (e) => { if (drag && drag.id === e.pointerId) drag = null; });
  return { at, ask, set(n, p) { const o = D; D = { ...n }; paintIt(); if (p || ['k', 'w', 'd', 'a', 'n', 'b'].some((k) => o[k] !== D[k])) make(p); ask(); }, hold(on) { hold = on; ask(); }, evening(on) { te = on ? 1 : 0; ask(); }, shot() { aim(dist); R.render(S, cam); return R.domElement; }, info: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles }) };
}
