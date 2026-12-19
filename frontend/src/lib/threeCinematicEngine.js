import * as THREE from "three";
import {
  createCakeFrostingTexture,
  createDoorPlaqueTexture,
  createEnvelopeTexture,
  createNeonSignTexture,
  createPolaroidTexture,
  createPopupCardTexture,
  createRugTexture,
  createStonePorchTexture,
  createWallWainscotTexture,
  createWelcomeMatTexture,
  createWoodTexture,
} from "./threeTextures";

export const ROOM_THEME_PRESETS = {
  birthday: {
    sky: 0x09131a,
    wallUpper: "#112b28",
    wallTrim: "#071a18",
    floorBase: "#3d2415",
    floorGrain: "#1a0d06",
    doorBase: "#064e4b",
    rug1: "#065f46",
    rug2: "#fbbf24",
    boxColor: 0x0d8a82,
    accentHex: "#fbbf24",
    plaqueSub: "THE DOOR TO YOUR SPECIAL DAY",
    defaultNeon: (name) => `Happy Birthday, ${name}!`,
    showBalloons: true,
    showCake: true,
    rain: false,
    confettiColors: [0xf43f5e, 0xfbbf24, 0x34d399, 0x60a5fa, 0xa855f7],
  },
  apology: {
    sky: 0x070c17,
    wallUpper: "#131d33",
    wallTrim: "#0b1220",
    floorBase: "#3b2012",
    floorGrain: "#140803",
    doorBase: "#472210",
    rug1: "#1e293b",
    rug2: "#f59e0b",
    boxColor: 0x1e3a8a,
    accentHex: "#fbbf24",
    plaqueSub: "A QUIET ROOM TO SAY I'M SORRY",
    defaultNeon: () => "I left my heart here",
    showBalloons: false,
    showCake: false,
    rain: true,
    confettiColors: [0xfbbf24, 0xfde68a, 0x93c5fd, 0xffffff],
  },
  anniversary: {
    sky: 0x140710,
    wallUpper: "#2a1020",
    wallTrim: "#170711",
    floorBase: "#361914",
    floorGrain: "#140705",
    doorBase: "#5c1735",
    rug1: "#881337",
    rug2: "#fda4af",
    boxColor: 0xbe123c,
    accentHex: "#fb7185",
    plaqueSub: "OUR PRIVATE MEMORY GALLERY",
    defaultNeon: () => "Still Falling For You",
    showBalloons: false,
    showCake: false,
    rain: false,
    confettiColors: [0xfb7185, 0xfda4af, 0xfde68a, 0xffffff],
  },
  longdistance: {
    sky: 0x050919,
    wallUpper: "#0f1736",
    wallTrim: "#090d21",
    floorBase: "#241b29",
    floorGrain: "#0d0912",
    doorBase: "#1e1b4b",
    rug1: "#312e81",
    rug2: "#a78bfa",
    boxColor: 0x4c1d95,
    accentHex: "#c4b5fd",
    plaqueSub: "NO MILES BETWEEN US TONIGHT",
    defaultNeon: (name) => `Waiting For You, ${name}`,
    showBalloons: false,
    showCake: false,
    rain: false,
    confettiColors: [0xa78bfa, 0xfde047, 0x38bdf8, 0xffffff],
  },
  love: {
    sky: 0x140b0e,
    wallUpper: "#29141d",
    wallTrim: "#14090e",
    floorBase: "#3d2215",
    floorGrain: "#170a04",
    doorBase: "#591d2b",
    rug1: "#7c2d12",
    rug2: "#fbbf24",
    boxColor: 0x9f1239,
    accentHex: "#fb923c",
    plaqueSub: "WRITTEN ONLY FOR YOU",
    defaultNeon: (name) => `Always Yours, ${name}`,
    showBalloons: false,
    showCake: false,
    rain: false,
    confettiColors: [0xfb7185, 0xfbbf24, 0xfde68a, 0xfb923c],
  },
  celebration: {
    sky: 0x081414,
    wallUpper: "#102b2a",
    wallTrim: "#071817",
    floorBase: "#3d2616",
    floorGrain: "#170c05",
    doorBase: "#064e4b",
    rug1: "#0f766e",
    rug2: "#fbbf24",
    boxColor: 0xd97706,
    accentHex: "#fde047",
    plaqueSub: "CELEBRATING YOU TODAY",
    defaultNeon: (name) => `Cheers To You, ${name}!`,
    showBalloons: true,
    showCake: false,
    rain: false,
    confettiColors: [0xfbbf24, 0x34d399, 0x60a5fa, 0xf43f5e],
  },
};

export function resolveCinematicPresetKey(gift) {
  const slug = (gift?.templateSlug || gift?.slug || "").toLowerCase();
  const occ = (gift?.occasion || "").toLowerCase();
  const style = (gift?.previewStyle || "").toLowerCase();

  if (occ.includes("birthday") || slug.includes("birthday") || slug === "make-a-wish" || slug === "golden-year" || slug === "wish-jar" || slug === "another-candle") {
    return "birthday";
  }
  if (occ.includes("apology") || slug.includes("sorry") || slug.includes("apology") || slug.includes("white-flag") || slug.includes("coffee-truce") || slug === "still-here") {
    return "apology";
  }
  if (occ.includes("anniversary") || slug.includes("memory") || slug === "paper-hearts" || slug === "our-timeline" || slug === "years-of-you") {
    return "anniversary";
  }
  if (occ.includes("distance") || slug.includes("midnight") || slug.includes("miles") || slug.includes("train") || slug === "same-sky" || slug === "quiet-distance") {
    return "longdistance";
  }
  if (occ.includes("love") || occ.includes("girlfriend") || occ.includes("boyfriend") || slug.includes("vinyl") || slug.includes("envelope") || style.includes("vinyl")) {
    return "love";
  }
  return "celebration";
}

/**
 * Full 11-step flagship 3D architectural world with real raycasted interactions,
 * multi-waypoint camera choreography, hinged door + handle, blowable candles,
 * inspectable photo wall, wax-sealed envelope, padlocked gift box & orbiting surprises.
 */
export function createCinematicRoomScene({
  scene,
  camera,
  presetKey = "birthday",
  recipientName = "Maya",
  senderName = "Aarav",
  photos = [],
  popupWords = [],
}) {
  const cfg = ROOM_THEME_PRESETS[presetKey] || ROOM_THEME_PRESETS.birthday;
  const disposables = [];
  const trackTex = (tex) => {
    disposables.push(tex);
    return tex;
  };

  scene.background = new THREE.Color(cfg.sky);
  scene.fog = new THREE.Fog(cfg.sky, 6.5, 22);

  // ---------------- LIGHTING ----------------
  const ambient = new THREE.AmbientLight(0xfff8ed, 0.55);
  scene.add(ambient);

  // Warm porch sconce light outside
  const porchLight = new THREE.PointLight(0xffbe6b, 4.2, 10);
  porchLight.position.set(0, 2.55, 4.35);
  scene.add(porchLight);

  // Warm interior chandelier light
  const roomLight = new THREE.PointLight(0xffe4b5, 5.2, 16);
  roomLight.position.set(0, 3.1, 0.2);
  roomLight.castShadow = true;
  scene.add(roomLight);

  // Accent rim spotlight on back photo wall & gift table
  const wallSpot = new THREE.SpotLight(0xfff0d4, 14, 12, Math.PI / 3.2, 0.5);
  wallSpot.position.set(0, 3.4, 0.5);
  wallSpot.target.position.set(0, 1.5, -3.0);
  scene.add(wallSpot, wallSpot.target);

  // Dramatic golden light beam erupting from inside the gift box when opened
  const boxGlowLight = new THREE.PointLight(0xfbbf24, 0, 8);
  boxGlowLight.position.set(0, 1.25, 0.05);
  scene.add(boxGlowLight);

  // ---------------- SHARED MATERIALS & TEXTURES ----------------
  const stoneTex = trackTex(createStonePorchTexture());
  const welcomeTex = trackTex(createWelcomeMatTexture(recipientName));
  const floorTex = trackTex(createWoodTexture(cfg.floorBase, cfg.floorGrain));
  floorTex.repeat.set(4, 5);
  const doorWoodTex = trackTex(createWoodTexture(cfg.doorBase, "#091614"));
  const wainscotTex = trackTex(createWallWainscotTexture(cfg.wallUpper, cfg.wallTrim));
  wainscotTex.repeat.set(3, 1);
  const rugTex = trackTex(createRugTexture(cfg.rug1, cfg.rug2));
  const plaqueTex = trackTex(createDoorPlaqueTexture(recipientName, cfg.plaqueSub));
  const neonTex = trackTex(createNeonSignTexture(cfg.defaultNeon(recipientName), cfg.accentHex));
  const frostingTex = trackTex(createCakeFrostingTexture("#fff8eb"));
  const envelopeTex = trackTex(createEnvelopeTexture(recipientName, senderName));

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.88,
    roughness: 0.18,
  });

  // ---------------- STEP 1: REALISTIC TWILIGHT ENTRANCE & PORCH ----------------
  const porchFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85 }),
  );
  porchFloor.rotation.x = -Math.PI / 2;
  porchFloor.position.set(0, 0, 6.2);
  porchFloor.receiveShadow = true;
  scene.add(porchFloor);

  // Raised stone welcome step
  const stepSlab = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.08, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x263042, roughness: 0.8 }),
  );
  stepSlab.position.set(0, 0.04, 3.9);
  scene.add(stepSlab);

  const welcomeMat = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.72),
    new THREE.MeshBasicMaterial({ map: welcomeTex }),
  );
  welcomeMat.rotation.x = -Math.PI / 2;
  welcomeMat.position.set(0, 0.085, 4.0);
  scene.add(welcomeMat);

  // Porch Sconce Lanterns flanking the doorway
  for (const sx of [-1.32, 1.32]) {
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 }),
    );
    bracket.position.set(sx, 2.25, 3.32);
    const globe = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.28, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.6,
      }),
    );
    globe.position.set(sx, 2.1, 3.4);
    scene.add(bracket, globe);
  }

  // ---------------- ROOM FLOOR, WAINSCOT WALLS & THRESHOLD ----------------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 8.6),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.01, -0.4);
  floor.receiveShadow = true;
  scene.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.05, 48),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.02, -0.1);
  rug.receiveShadow = true;
  scene.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({ map: wainscotTex, roughness: 0.78 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.6), wallMat);
  backWall.position.set(0, 2.3, -3.4);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 4.6), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-4.3, 2.3, -0.2);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 4.6), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(4.3, 2.3, -0.2);
  scene.add(rightWall);

  // Soft ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 8.6),
    new THREE.MeshStandardMaterial({ color: cfg.wallTrim, roughness: 0.9 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.5, -0.2);
  scene.add(ceiling);

  // Front Dividing Wall & Architectural Doorway Frame at z = 3.2
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });
  const divL = new THREE.Mesh(new THREE.BoxGeometry(3.45, 4.6, 0.24), trimMat);
  divL.position.set(-2.6, 2.3, 3.2);
  const divR = new THREE.Mesh(new THREE.BoxGeometry(3.45, 4.6, 0.24), trimMat);
  divR.position.set(2.6, 2.3, 3.2);
  const divT = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.8, 0.24), trimMat);
  divT.position.set(0, 3.7, 3.2);
  scene.add(divL, divR, divT);

  // Warm Frosted Transom Window Above Door leaking interior golden birthday glow!
  const transom = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 0.42),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 }),
  );
  transom.position.set(0, 3.05, 3.33);
  scene.add(transom);

  // Door Casing Pillars
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.84, 0.3), brassMat);
  jambL.position.set(-0.9, 1.42, 3.2);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.84, 0.3), brassMat);
  jambR.position.set(0.9, 1.42, 3.2);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.32), brassMat);
  lintel.position.set(0, 2.84, 3.2);
  scene.add(jambL, jambR, lintel);

  // Hinged 3D Door Group
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.84, 0.08, 3.2);
  scene.add(doorPivot);

  const doorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 2.72, 0.11),
    new THREE.MeshStandardMaterial({ map: doorWoodTex, roughness: 0.42, metalness: 0.1 }),
  );
  doorSlab.position.set(0.84, 1.36, 0);
  doorSlab.userData = { interact: "door" };
  doorPivot.add(doorSlab);

  // Recessed beveled panels
  const insetMat = new THREE.MeshStandardMaterial({
    color: 0x050909,
    transparent: true,
    opacity: 0.28,
    roughness: 0.5,
  });
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.13), insetMat);
  topPanel.position.set(0.84, 2.02, 0);
  topPanel.userData = { interact: "door" };
  const botPanel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 0.13), insetMat);
  botPanel.position.set(0.84, 0.62, 0);
  botPanel.userData = { interact: "door" };
  doorPivot.add(topPanel, botPanel);

  // Engraved Brass Door Plaque
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.42),
    new THREE.MeshBasicMaterial({ map: plaqueTex }),
  );
  plaque.position.set(0.84, 1.62, 0.068);
  plaque.userData = { interact: "door" };
  doorPivot.add(plaque);

  // Swinging Brass Door Knocker
  const knockerGroup = new THREE.Group();
  knockerGroup.position.set(0.84, 1.18, 0.075);
  const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 12, 24), brassMat);
  knockerRing.position.y = -0.055;
  knockerRing.userData = { interact: "door" };
  knockerGroup.add(knockerRing);
  doorPivot.add(knockerGroup);

  // Turning Brass Door Lever Handle
  const handleGroup = new THREE.Group();
  handleGroup.position.set(1.48, 1.18, 0.075);
  const handlePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), brassMat);
  handlePlate.rotation.x = Math.PI / 2;
  const handleLever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), brassMat);
  handleLever.position.set(-0.06, 0, 0.04);
  handleLever.userData = { interact: "door" };
  handleGroup.add(handlePlate, handleLever);
  doorPivot.add(handleGroup);

  // Threshold Warm Light Leak Under Door
  const thresholdGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.64, 0.34),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.52 }),
  );
  thresholdGlow.rotation.x = -Math.PI / 2;
  thresholdGlow.position.set(0, 0.09, 3.4);
  scene.add(thresholdGlow);

  // ---------------- STEP 5: BEAUTIFUL ROOM DECORATIONS ----------------
  // Glowing Neon Wall Tribute
  const neon = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.9),
    new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
  );
  neon.position.set(0, 3.25, -3.32);
  scene.add(neon);

  // Overhead Fairy Light Catenary Strings + Party Pennant Bunting
  const buntingColors = [0xf43f5e, 0xfbbf24, 0x34d399, 0x60a5fa, 0xa855f7];
  for (let i = -8; i <= 8; i += 1) {
    const x = i * 0.45;
    const sag = Math.cos((i / 8) * (Math.PI / 2)) * 0.38;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0xfda4af }),
    );
    bulb.position.set(x, 3.95 - sag, -2.2);
    scene.add(bulb);

    if (cfg.showBalloons) {
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.24, 3),
        new THREE.MeshStandardMaterial({
          color: buntingColors[Math.abs(i) % buntingColors.length],
          roughness: 0.4,
        }),
      );
      flag.rotation.x = Math.PI;
      flag.position.set(x, 3.85 - sag, -1.1);
      scene.add(flag);
    }
  }

  // Glossy Helium Balloons with Strings (when festive/birthday)
  const bobbingDecor = [];
  if (cfg.showBalloons) {
    const balloonCoords = [
      [-2.5, 2.35, -1.9, 0xf43f5e],
      [-2.1, 2.65, -1.4, 0xfbbf24],
      [-2.75, 2.1, -0.7, 0x34d399],
      [2.5, 2.45, -1.8, 0x60a5fa],
      [2.15, 2.75, -1.2, 0xa855f7],
      [2.75, 2.15, -0.6, 0xfbbf24],
      [-1.55, 2.95, -2.7, 0xf472b6],
      [1.55, 2.95, -2.7, 0x2dd4bf],
    ];
    balloonCoords.forEach(([bx, by, bz, col], idx) => {
      const bGroup = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 20, 20),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.18, metalness: 0.25 }),
      );
      sphere.scale.set(1, 1.22, 1);
      const string = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 1.05, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.55 }),
      );
      string.position.y = -0.75;
      bGroup.add(sphere, string);
      bGroup.position.set(bx, by, bz);
      scene.add(bGroup);
      bobbingDecor.push({ mesh: bGroup, baseY: by, phase: idx * 0.9 });
    });
  }

  // ---------------- STEP 6: INTERACTIVE 3D PHOTOGRAPH GALLERY WALL ----------------
  const displayPhotos = photos.slice(0, 3);
  const wallPhotoPositions = [
    { pos: [-1.85, 1.95, -3.28], rotY: 0.08, rotZ: -0.04 },
    { pos: [0, 2.05, -3.32], rotY: 0, rotZ: 0.02 },
    { pos: [1.85, 1.95, -3.28], rotY: -0.08, rotZ: 0.04 },
  ];
  const wallPhotoFrames = displayPhotos.map((p, idx) => {
    const tex = trackTex(createPolaroidTexture(p.url, p.caption, cfg.accentHex));
    const slot = wallPhotoPositions[idx % wallPhotoPositions.length];
    const frameGroup = new THREE.Group();
    frameGroup.position.set(...slot.pos);
    frameGroup.rotation.set(0, slot.rotY, slot.rotZ);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 1.06, 0.04),
      brassMat,
    );
    backing.userData = { interact: "photo", photoIndex: idx };

    const picPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.98),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    picPlane.position.z = 0.025;
    picPlane.userData = { interact: "photo", photoIndex: idx };

    frameGroup.add(backing, picPlane);
    scene.add(frameGroup);
    return frameGroup;
  });

  // ---------------- STEP 6B: INTERACTIVE PERSONAL OBJECTS (CAKE / ENVELOPE) ----------------
  const sideTableTex = trackTex(createWoodTexture("#452512", "#170b04"));
  const cakeTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.55, 0.68, 28),
    new THREE.MeshStandardMaterial({ map: sideTableTex, roughness: 0.45 }),
  );
  cakeTable.position.set(1.75, 0.34, -0.55);
  scene.add(cakeTable);

  const cakeFlames = [];
  const smokeWisps = [];
  const candleSmokeStart = [0, 0, 0];

  if (cfg.showCake) {
    // Detailed 2-Tier Birthday Cake on right side-table
    const cakeStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.42, 0.08, 28),
      brassMat,
    );
    cakeStand.position.set(1.75, 0.72, -0.55);
    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.28, 28),
      new THREE.MeshStandardMaterial({ map: frostingTex, roughness: 0.4 }),
    );
    tier1.position.set(1.75, 0.9, -0.55);
    tier1.userData = { interact: "cake" };
    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.3, 0.22, 28),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.38 }),
    );
    tier2.position.set(1.75, 1.15, -0.55);
    tier2.userData = { interact: "cake" };
    scene.add(cakeStand, tier1, tier2);

    [
      [-0.11, 0.03],
      [0, -0.06],
      [0.11, 0.03],
    ].forEach(([cx, cz], idx) => {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.19, 10),
        brassMat,
      );
      stick.position.set(1.75 + cx, 1.35, -0.55 + cz);
      stick.userData = { interact: "candle", candleIndex: idx };

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.1, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      );
      flame.position.set(1.75 + cx, 1.49, -0.55 + cz);
      flame.userData = { interact: "candle", candleIndex: idx };

      const wisp = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0 }),
      );
      wisp.position.set(1.75 + cx, 1.52, -0.55 + cz);

      scene.add(stick, flame, wisp);
      cakeFlames.push(flame);
      smokeWisps.push(wisp);
    });
  } else {
    // Non-cake worlds get a glowing golden Trophy / Lantern / Keepsake lamp on the right table
    const orbLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    orbLamp.position.set(1.75, 0.96, -0.55);
    orbLamp.userData = { interact: "cake" };
    scene.add(orbLamp);
  }

  // Wax-sealed Keepsake Envelope resting on left accent table
  const envTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.48, 0.65, 24),
    new THREE.MeshStandardMaterial({ map: sideTableTex, roughness: 0.45 }),
  );
  envTable.position.set(-1.75, 0.325, -0.55);
  const envelopeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.03, 0.35),
    new THREE.MeshBasicMaterial({ map: envelopeTex }),
  );
  envelopeMesh.position.set(-1.75, 0.67, -0.55);
  envelopeMesh.rotation.y = 0.32;
  envelopeMesh.userData = { interact: "envelope" };
  scene.add(envTable, envelopeMesh);

  // ---------------- STEP 7–9: CENTER LOCKED GIFT BOX WITH PADLOCK & HINGED LID ----------------
  const giftPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.56, 1.25),
    new THREE.MeshStandardMaterial({ map: sideTableTex, roughness: 0.4 }),
  );
  giftPlinth.position.set(0, 0.28, -0.1);
  scene.add(giftPlinth);

  const boxGroup = new THREE.Group();
  boxGroup.position.set(0, 0.56, -0.1);
  scene.add(boxGroup);

  const boxBodyMat = new THREE.MeshStandardMaterial({
    color: cfg.boxColor,
    roughness: 0.32,
    metalness: 0.16,
  });
  const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.9), boxBodyMat);
  boxBase.position.y = 0.31;
  boxBase.userData = { interact: "giftbox" };

  const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.63, 0.14), brassMat);
  strap1.position.y = 0.31;
  strap1.userData = { interact: "giftbox" };
  const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.63, 0.93), brassMat);
  strap2.position.y = 0.31;
  strap2.userData = { interact: "giftbox" };
  boxGroup.add(boxBase, strap1, strap2);

  // Detailed 3D Padlock clasped on front of box
  const padlockGroup = new THREE.Group();
  padlockGroup.position.set(0, 0.42, 0.48);
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.07), brassMat);
  lockBody.userData = { interact: "giftbox" };
  const lockShackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.018, 10, 20, Math.PI),
    brassMat,
  );
  lockShackle.position.y = 0.1;
  lockShackle.userData = { interact: "giftbox" };
  padlockGroup.add(lockBody, lockShackle);
  boxGroup.add(padlockGroup);

  // Hinged Gift Box Lid + 4-loop Bow
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.62, -0.46);
  boxGroup.add(lidPivot);

  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.98), boxBodyMat);
  lidMesh.position.set(0, 0.06, 0.46);
  lidMesh.userData = { interact: "giftbox" };
  lidPivot.add(lidMesh);

  for (let b = 0; b < 4; b += 1) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 10, 24), brassMat);
    const angle = (b / 4) * Math.PI * 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * 0.12, 0.18, 0.46 + Math.sin(angle) * 0.12);
    loop.rotation.y = -angle;
    loop.userData = { interact: "giftbox" };
    lidPivot.add(loop);
  }

  // ---------------- STEP 10: CELEBRATION PARTICLES + 3D FLOATING SURPRISE GALLERY ----------------
  const confettiCount = 220;
  const confGeo = new THREE.BufferGeometry();
  const confPos = new Float32Array(confettiCount * 3);
  const confVel = new Float32Array(confettiCount);
  const confCol = new Float32Array(confettiCount * 3);
  for (let i = 0; i < confettiCount; i += 1) {
    confPos[i * 3] = (Math.random() - 0.5) * 4.8;
    confPos[i * 3 + 1] = 0.8 + Math.random() * 3.5;
    confPos[i * 3 + 2] = (Math.random() - 0.5) * 3.6;
    confVel[i] = 0.5 + Math.random() * 1.1;
    const c = new THREE.Color(cfg.confettiColors[i % cfg.confettiColors.length]);
    confCol[i * 3] = c.r;
    confCol[i * 3 + 1] = c.g;
    confCol[i * 3 + 2] = c.b;
  }
  confGeo.setAttribute("position", new THREE.BufferAttribute(confPos, 3));
  confGeo.setAttribute("color", new THREE.BufferAttribute(confCol, 3));
  const confMat = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0,
  });
  const confPoints = new THREE.Points(confGeo, confMat);
  scene.add(confPoints);

  // Orbiting 3D Surprise Items emerging from inside the open box (up to 8 words + 8 photos)
  const surpriseItems = [];
  const wordDefs = popupWords.slice(0, 8).map((text) => ({ kind: "word", text }));
  const photoDefs = photos.slice(0, 8).map((p) => ({
    kind: "photo",
    url: p.url,
    caption: p.caption || "Memory",
  }));
  const allDefs = [];
  const maxSurprises = Math.max(wordDefs.length, photoDefs.length);
  for (let i = 0; i < maxSurprises; i += 1) {
    if (wordDefs[i]) allDefs.push(wordDefs[i]);
    if (photoDefs[i]) allDefs.push(photoDefs[i]);
  }
  allDefs.forEach((def, idx) => {
    const tex =
      def.kind === "photo"
        ? trackTex(createPolaroidTexture(def.url, def.caption, cfg.accentHex))
        : trackTex(createPopupCardTexture(def.text, cfg.accentHex));

    const mesh = new THREE.Mesh(
      def.kind === "photo"
        ? new THREE.PlaneGeometry(0.68, 0.8)
        : new THREE.PlaneGeometry(1.12, 0.4),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, side: THREE.DoubleSide }),
    );
    mesh.position.set(0, 0.85, -0.1);
    mesh.visible = false;
    mesh.userData = { interact: "surprise", surpriseIndex: idx, visibleIndex: idx };
    scene.add(mesh);
    surpriseItems.push({ mesh, def, idx });
  });

  // Optional 3D rain outside porch (for apology)
  let rainPoints = null;
  if (cfg.rain) {
    const rGeo = new THREE.BufferGeometry();
    const rPos = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i += 1) {
      rPos[i * 3] = (Math.random() - 0.5) * 6;
      rPos[i * 3 + 1] = Math.random() * 4.5;
      rPos[i * 3 + 2] = 3.5 + Math.random() * 3.0;
    }
    rGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
    rainPoints = new THREE.Points(
      rGeo,
      new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.045, transparent: true, opacity: 0.6 }),
    );
    scene.add(rainPoints);
  }

  // Initial camera position outside entrance
  camera.position.set(0, 1.52, 6.25);
  const currentLook = new THREE.Vector3(0, 1.4, 3.2);
  const targetCamPos = new THREE.Vector3(0, 1.52, 6.25);
  const targetCamLook = new THREE.Vector3(0, 1.4, 3.2);

  let lockDropY = 0.42;

  return {
    surpriseItems,
    update(t, dt, state) {
      // 1. Door, handle & knocker physics
      const doorOpen = state.stage !== "entrance";
      const targetHandle = doorOpen ? -0.45 : 0;
      handleGroup.rotation.z += (targetHandle - handleGroup.rotation.z) * 0.14;

      const targetDoorRot = doorOpen ? -Math.PI * 0.6 : 0;
      doorPivot.rotation.y += (targetDoorRot - doorPivot.rotation.y) * 0.075;

      if (state.knockShake > 0) {
        doorPivot.rotation.z = Math.sin(t * 54) * 0.024 * state.knockShake;
        knockerGroup.rotation.x = Math.sin(t * 36) * 0.5 * state.knockShake;
      } else {
        doorPivot.rotation.z = 0;
        knockerGroup.rotation.x = 0;
      }

      // 2. Padlock unlock drop & box shake
      if (state.boxShake > 0) {
        boxGroup.rotation.z = Math.sin(t * 50) * 0.07 * state.boxShake;
      } else {
        boxGroup.rotation.z = 0;
      }

      const isUnlocked =
        state.stage === "opening" || state.stage === "celebrate" || state.stage === "finale";
      if (isUnlocked) {
        lockDropY = Math.max(-0.5, lockDropY - dt * 1.8);
        padlockGroup.position.y = lockDropY;
        padlockGroup.rotation.z += dt * 4;
        padlockGroup.visible = lockDropY > -0.45;
      } else {
        lockDropY = 0.42;
        padlockGroup.position.y = 0.42;
        padlockGroup.rotation.z = 0;
        padlockGroup.visible = true;
      }

      // 3. Hinged Gift Lid & Volumetric Beam
      const targetLid = isUnlocked ? -Math.PI * 0.72 : 0;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.085;
      boxGlowLight.intensity += ((isUnlocked ? 6.5 : 0) - boxGlowLight.intensity) * 0.08;
      confMat.opacity += ((isUnlocked ? 0.92 : 0) - confMat.opacity) * 0.08;

      if (isUnlocked) {
        const cAttr = confGeo.getAttribute("position");
        for (let i = 0; i < confettiCount; i += 1) {
          let cy = cAttr.getY(i) - confVel[i] * dt * 0.85;
          if (cy < 0.1) {
            cy = 3.8;
            cAttr.setX(i, (Math.random() - 0.5) * 4.5);
          }
          cAttr.setY(i, cy);
        }
        cAttr.needsUpdate = true;
      }

      // 4. Cake candles & rising smoke puffs
      cakeFlames.forEach((flame, idx) => {
        const lit = state.candlesLit[idx];
        flame.visible = lit;
        if (lit) {
          flame.scale.setScalar(0.92 + Math.sin(t * 15 + idx * 2) * 0.16);
          smokeWisps[idx].material.opacity = 0;
          candleSmokeStart[idx] = 0;
        } else {
          candleSmokeStart[idx] += dt;
          const life = candleSmokeStart[idx];
          if (life < 2.2) {
            smokeWisps[idx].position.y = 1.52 + life * 0.35;
            smokeWisps[idx].material.opacity = Math.max(0, 0.45 * (1 - life / 2.2));
          } else {
            smokeWisps[idx].material.opacity = 0;
          }
        }
      });

      // 5. Bobbing helium balloons & porch rain
      bobbingDecor.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(t * 1.5 + b.phase) * 0.1;
      });
      if (rainPoints) {
        const rAttr = rainPoints.geometry.getAttribute("position");
        for (let i = 0; i < 220; i += 1) {
          let ry = rAttr.getY(i) - dt * 5.4;
          if (ry < 0) ry = 4.5;
          rAttr.setY(i, ry);
        }
        rAttr.needsUpdate = true;
      }

      // 6. Floating 3D Polaroids & Message Cards emerging from the open box
      const filterMode = state.popupFilter || "mixed";
      const activePool = surpriseItems
        .filter((it) =>
          filterMode === "words"
            ? it.def.kind === "word"
            : filterMode === "photos"
              ? it.def.kind === "photo"
              : true,
        )
        .slice(0, 8);

      surpriseItems.forEach((item) => {
        const activeIdx = activePool.indexOf(item);
        if (!isUnlocked || activeIdx === -1) {
          item.mesh.visible = false;
          item.mesh.material.opacity = 0;
          return;
        }
        item.mesh.visible = true;
        item.mesh.userData.visibleIndex = activeIdx;
        item.mesh.material.opacity += (1 - item.mesh.material.opacity) * 0.08;

        const isFocused = state.stage === "celebrate" && state.focusedSurprise === activeIdx;
        if (isFocused) {
          item.mesh.position.lerp(new THREE.Vector3(0, 1.55, 1.15), 0.1);
          item.mesh.scale.lerp(new THREE.Vector3(1.22, 1.22, 1.22), 0.1);
        } else {
          const angle = t * 0.32 + (activeIdx / Math.max(1, activePool.length)) * Math.PI * 2;
          const radius = state.stage === "finale" ? 2.1 : 1.45;
          const tx = Math.cos(angle) * radius;
          const tz = -0.15 + Math.sin(angle) * 0.85;
          const ty = 1.68 + Math.sin(t * 1.4 + activeIdx) * 0.16;
          item.mesh.position.lerp(new THREE.Vector3(tx, ty, tz), 0.07);
          item.mesh.scale.lerp(new THREE.Vector3(0.85, 0.85, 0.85), 0.08);
        }
        item.mesh.lookAt(camera.position);
      });

      // 7. Smooth Multi-Stage Camera Choreography
      if (state.stage === "entrance") {
        targetCamPos.set(state.yaw * 0.35, 1.52 + state.pitch * 0.15, 6.15);
        targetCamLook.set(0, 1.42, 3.2);
      } else if (state.stage === "entering") {
        targetCamPos.set(0, 1.55, 2.35);
        targetCamLook.set(0, 1.45, -1.5);
      } else if (state.stage === "explore") {
        if (state.focusTarget === "cake") {
          targetCamPos.set(0.95, 1.68, 0.95);
          targetCamLook.set(1.75, 1.12, -0.55);
        } else if (state.focusTarget === "envelope") {
          targetCamPos.set(-1.1, 1.45, 0.75);
          targetCamLook.set(-1.75, 0.68, -0.55);
        } else if (state.focusTarget?.startsWith("photo-")) {
          const pIdx = Number(state.focusTarget.split("-")[1]) || 0;
          const slot = wallPhotoPositions[pIdx % wallPhotoPositions.length];
          targetCamPos.set(slot.pos[0], 1.92, -1.35);
          targetCamLook.set(slot.pos[0], slot.pos[1], -3.3);
        } else {
          targetCamPos.set(state.yaw * 0.95, 1.62 + state.pitch * 0.25, 2.35);
          targetCamLook.set(state.yaw * 0.6, 1.38 - state.pitch * 0.35, -1.2);
        }
      } else if (state.stage === "question") {
        targetCamPos.set(0, 1.24, 1.58);
        targetCamLook.set(0, 0.98, 0.25);
      } else if (state.stage === "opening" || state.stage === "celebrate") {
        targetCamPos.set(state.yaw * 0.45, 1.68, 2.85);
        targetCamLook.set(0, 1.45, -0.1);
      } else if (state.stage === "finale") {
        targetCamPos.set(0, 1.95, 3.05);
        targetCamLook.set(0, 2.3, -2.5);
      }

      camera.position.lerp(targetCamPos, 0.065);
      currentLook.lerp(targetCamLook, 0.075);
      camera.lookAt(currentLook);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
