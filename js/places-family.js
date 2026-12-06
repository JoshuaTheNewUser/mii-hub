/*
 * places-family.js
 * Three additive, explorable 3D destinations for the family expansion.
 * Built with World3D's shared toon-shaded toolkit.
 */
(function (root) {
  "use strict";
  if (!root.World3D || !root.World3D.kit) return;
  const K = root.World3D.kit, THREE = K.THREE;
  const { toon, G, put, ball, block, parkBench, lampPost, skyDome, addLights, group, dynamic } = K;
  const PI = Math.PI;

  function sign(parent, text, x, z, color) {
    const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color || "#27865b"; ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "#fff"; ctx.font = "bold 48px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false });
    const mesh = put(parent, new THREE.PlaneGeometry(5.2, 1.3), mat, { x, y: 3.5, z, ry: 0, shadow: false });
    return mesh;
  }
  function makeBase(id, cfg) {
    const root = new THREE.Group(), anim = [];
    addLights(root, { sky: cfg.sky, ground: cfg.ground, hemi: 0.62, sun: 0.85, ambient: 0.32 });
    skyDome(root, cfg.sky, 0xe8f5ff, cfg.horizon || cfg.sky);
    // A compact town square, with a walkable plaza around the central buildings.
    put(root, G.box(), toon(cfg.floor), { x: 0, y: -0.22, z: 0, sx: 39, sy: 0.45, sz: 27, shadow: false });
    put(root, G.box(), toon(cfg.trim || 0xffffff), { x: 0, y: 0.025, z: 0, sx: 36, sy: 0.08, sz: 24, shadow: false });
    // planter islands at the edges add scale without blocking the central paths
    for (const x of [-15, 15]) for (const z of [-8.5, 8.5]) {
      put(root, G.cyl(16), toon(0x9a7654), { x, y: 0.18, z, sx: 2.2, sy: 0.35, sz: 2.2 });
      put(root, G.cyl(16), toon(0x64b65b), { x, y: 0.4, z, sx: 1.95, sy: 0.12, sz: 1.95 });
      K.roundTree(root, x, z, 1.5);
    }
    return { root, anim };
  }
  function building(root, x, z, color, w, h, d, roof) {
    put(root, G.box(), toon(color), { x, y: h / 2 + 0.1, z, sx: w, sy: h, sz: d });
    put(root, G.box(), toon(roof || 0xf5f5f5), { x, y: h + 0.18, z, sx: w + 0.35, sy: 0.3, sz: d + 0.35 });
    for (let yy = 1.2; yy < h - 0.4; yy += 1.35) for (let xx = -w / 2 + 0.7; xx < w / 2; xx += 1.35) {
      put(root, G.box(), toon(0x9ed9ed), { x: x + xx, y: yy, z: z + d / 2 + 0.025, sx: 0.65, sy: 0.72, sz: 0.06, shadow: false });
    }
  }
  function buildHospital() {
    const { root, anim } = makeBase("hospital", { sky: 0x8fc9ef, ground: 0xd6e8dc, floor: 0xe6f0ed, trim: 0xffffff });
    building(root, 0, -5.2, 0xf2f5f7, 12, 5.6, 6, 0x54a9cf);
    // red cross and entrance canopy
    put(root, G.box(), toon(0xe94d58), { x: 0, y: 4.2, z: -1.9, sx: 0.8, sy: 2.4, sz: 0.22 });
    put(root, G.box(), toon(0xe94d58), { x: 0, y: 4.2, z: -1.9, sx: 2.4, sy: 0.8, sz: 0.22 });
    put(root, G.box(), toon(0x4c9fc5), { x: 0, y: 2.2, z: -1.45, sx: 4.5, sy: 0.35, sz: 2.4 });
    // reception desk and waiting seats
    put(root, G.box(), toon(0x9b7658), { x: -5.5, y: 0.75, z: 1.8, sx: 4.2, sy: 1.2, sz: 1.1 });
    for (let i = 0; i < 4; i++) {
      const x = -4.8 + i * 3.2;
      put(root, G.box(), toon(0x5e9bb8), { x, y: 0.48, z: 6.4, sx: 1.65, sy: 0.45, sz: 0.7 });
      put(root, G.box(), toon(0x5e9bb8), { x, y: 1.1, z: 6.75, sx: 1.65, sy: 0.9, sz: 0.28 });
    }
    sign(root, "HOSPITAL", 0, -1.8, "#318eb5");
    lampPost(root, -12, 2); lampPost(root, 12, 2);
    return { group: root, background: 0x9bcce8, fog: [0x9bcce8, 100, 260], cameraTilt: 0.42, cameraMaxDistance: 36,
      bounds: { minX: -17, maxX: 17, minZ: -10.5, maxZ: 10.5 },
      obstacles: [{ x: 0, z: -5.2, w: 12.5, d: 6.5 }, { x: -5.5, z: 1.8, w: 4.5, d: 1.4 }, ...[-4.8,-1.6,1.6,4.8].map(x => ({ x, z: 6.4, w: 1.8, d: 1.0 }))],
      water: [], spots: [
        { x: -8, z: 3.5, emoji: "🩺", activity: "checking in at reception", lines: ["Hello! How can we help?", "Welcome to the hospital."] },
        { x: 8, z: 6.4, emoji: "🪑", activity: "waiting for an appointment", seat: { x: 8, z: 7.1, y: 0.25 }, lines: ["The waiting room is cozy.", "I wonder when it's our turn."] },
        { x: 0, z: 9, emoji: "👋", activity: "visiting family", lines: ["It's nice to see you!", "How is everyone doing?"] }
      ],
      lines: ["The hospital is very busy today.", "I hope everyone has a good day.", "The staff are so helpful."],
      entrance: { x: 0, z: 10 }, update(t) { anim.forEach(fn => fn(t)); } };
  }
  function buildMall() {
    const { root, anim } = makeBase("mall", { sky: 0x9bcdf0, ground: 0xe4e0d5, floor: 0xe7e2ef, trim: 0xffffff });
    // bright shop fronts around an open pedestrian concourse
    const shops = [
      { x: -10, color: 0xf5a6c8, label: 0xf08ab8 },
      { x: 0, color: 0x8dc7ed, label: 0x478fcb },
      { x: 10, color: 0xf4d17d, label: 0xe9a83f }
    ];
    shops.forEach((s, i) => {
      building(root, s.x, -6, s.color, 7, 4.2, 5, 0xffffff);
      put(root, G.box(), toon(s.label), { x: s.x, y: 3.1, z: -3.35, sx: 5.7, sy: 0.75, sz: 0.18 });
      put(root, G.box(), toon(0x8fd6e9), { x: s.x, y: 1.35, z: -3.35, sx: 2.0, sy: 2.1, sz: 0.12 });
    });
    // food court tables
    for (let i = 0; i < 4; i++) {
      const x = -9 + (i % 2) * 18, z = 2 + Math.floor(i / 2) * 4;
      put(root, G.cyl(16), toon(0xd99a61), { x, y: 0.85, z, sx: 1.0, sy: 0.18, sz: 1.0 });
      for (let a = 0; a < 4; a++) { const ang = a * PI / 2; put(root, G.box(), toon(0x5b91b7), { x: x + Math.cos(ang) * 1.35, y: 0.48, z: z + Math.sin(ang) * 1.35, sx: 0.65, sy: 0.75, sz: 0.65 }); }
    }
    sign(root, "MII MALL", 0, -3.25, "#8a62bd");
    for (let x = -14; x <= 14; x += 7) lampPost(root, x, 9);
    return { group: root, background: 0xb5d8ed, fog: [0xb5d8ed, 100, 260], cameraTilt: 0.42, cameraMaxDistance: 37,
      bounds: { minX: -17, maxX: 17, minZ: -10.5, maxZ: 10.5 },
      obstacles: [...shops.map(s => ({ x: s.x, z: -6, w: 7.5, d: 5.5 })), ...[-9,9].flatMap(x => [2,6].map(z => ({ x, z, r: 1.15 })))],
      water: [], spots: [
        { x: -10, z: 0, emoji: "🛍️", activity: "shopping", lines: ["Look at all these things!", "I found something nice."] },
        { x: 0, z: 7, emoji: "🍔", activity: "eating at the food court", arms: "eat", lines: ["This is delicious!", "Let's grab a snack."] },
        { x: 10, z: 0, emoji: "🧸", activity: "browsing the toy shop", lines: ["So many toys!", "Which one should I choose?"] }
      ],
      lines: ["The mall is lively today.", "Let's look around!", "Maybe we can find a gift."],
      entrance: { x: 0, z: 10 }, update(t) { anim.forEach(fn => fn(t)); } };
  }
  function buildCity() {
    const { root, anim } = makeBase("city", { sky: 0x8dc5ef, ground: 0xb7d3a0, floor: 0x858b92, trim: 0xffffff });
    // pedestrian pavements and a road crossing through the square
    put(root, G.box(), toon(0x555b63), { x: 0, y: 0.08, z: -1.5, sx: 37, sy: 0.12, sz: 5.2 });
    for (let x = -16; x <= 16; x += 4) put(root, G.box(), toon(0xf8e7a0), { x, y: 0.16, z: -1.5, sx: 2.0, sy: 0.025, sz: 0.18, shadow: false });
    building(root, -12, -7, 0xe6a77d, 6, 6, 5, 0x8d6758);
    building(root, -4, -7, 0x9db9d7, 6, 8, 5, 0x647c9c);
    building(root, 4, -7, 0xe8d28a, 6, 5, 5, 0x9c8050);
    building(root, 12, -7, 0xb7d9b1, 6, 7, 5, 0x6b946b);
    sign(root, "DOWNTOWN", 0, -3.25, "#4f8065");
    // moving cars stay on the road and away from pedestrian areas
    const cars = [];
    for (let i = 0; i < 4; i++) {
      const car = group(root, -16 + i * 9, 0, -1.5);
      block(car, [0xe85c62,0x4c91d0,0xf0c54e,0x62ad78][i], 0, 0.5, 0, 2.2, 0.7, 1.2, 0.12);
      put(car, G.box(), toon(0x9ed8e9), { x: 0, y: 1.0, z: 0, sx: 1.1, sy: 0.45, sz: 0.95, shadow: false });
      cars.push({ car, start: -16 + i * 9 });
    }
    anim.push((t) => cars.forEach((c, i) => { c.car.position.x = ((c.start + t * (i % 2 ? -2.2 : 2.2) + 16 + 64) % 64) - 32; }));
    lampPost(root, -16, 6); lampPost(root, 16, 6);
    return { group: root, background: 0xa9d2ed, fog: [0xa9d2ed, 110, 280], cameraTilt: 0.44, cameraMaxDistance: 39,
      bounds: { minX: -17, maxX: 17, minZ: -10.5, maxZ: 10.5 },
      obstacles: [
        ...[-12,-4,4,12].map((x,i) => ({ x, z: -7, w: 6.5, d: 5.5 })),
        { x: 0, z: -1.5, w: 37, d: 5.2 }
      ],
      water: [], spots: [
        { x: -10, z: 4, emoji: "🏙️", activity: "exploring downtown", lines: ["Look at all these buildings!", "The city is bustling today."] },
        { x: 0, z: 8, emoji: "🚦", activity: "waiting at the crossing", lines: ["Let's wait for the signal.", "We can cross together."] },
        { x: 10, z: 4, emoji: "🚌", activity: "visiting the bus stop", lines: ["Where should we go next?", "The bus should be here soon."] }
      ],
      lines: ["What a busy city!", "Let's explore downtown.", "I like walking around here."],
      entrance: { x: 0, z: 10 }, update(t) { anim.forEach(fn => fn(t)); } };
  }
  root.World3D.addPlace({ id: "hospital", name: "Hospital", icon: "🏥" }, buildHospital);
  root.World3D.addPlace({ id: "mall", name: "Mall", icon: "🛍️" }, buildMall);
  root.World3D.addPlace({ id: "city", name: "City", icon: "🏙️" }, buildCity);
})(typeof self !== "undefined" ? self : this);
