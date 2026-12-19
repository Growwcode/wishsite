import * as THREE from "three";
import {
  createDoorPlaqueTexture,
  createNeonSignTexture,
  createPolaroidTexture,
  createRugTexture,
  createWoodTexture,
} from "./threeTextures";

function makeStarDust(count, colorHex, size = 0.05) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = Math.random() * 5.8 - 0.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
  });
  return { points: new THREE.Points(geo, mat), geo, count };
}

/**
 * Builds one of 6 bespoke, camera-choreographed 3D storytelling scenes.
 * Returns { update(t, dt, state), dispose() }.
 */
export function buildInteractiveWorld({ scene, camera, worldMode, recipientName, senderName, photos }) {
  const disposables = [];
  const track = (...items) => {
    disposables.push(...items);
    return items[0];
  };

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.85,
    roughness: 0.2,
  });

  // Shared lights
  const ambient = new THREE.AmbientLight(0xffffff, worldMode === "birthday" ? 0.14 : 0.65);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xfde68a, worldMode === "birthday" ? 0.2 : 3.4, 18);
  keyLight.position.set(1.5, 3.2, 4.2);
  scene.add(keyLight);

  const openGlow = new THREE.PointLight(0xfbbf24, 0, 8);
  openGlow.position.set(0, 1.3, 0.4);
  scene.add(openGlow);

  // Celebration particles when gift is unlocked
  const confetti = makeStarDust(160, worldMode === "birthday" ? 0xfde047 : 0xfbbf24, 0.085);
  confetti.points.material.opacity = 0;
  scene.add(confetti.points);

  let lookTarget = new THREE.Vector3(0, 1.2, 0);
  let worldUpdate = () => {};

  // ===========================================================================
  // 1. APOLOGY: Rainy Porch Door -> Hallway Walk -> Steaming Mug & Velvet Box
  // ===========================================================================
  if (worldMode === "apology") {
    scene.background = new THREE.Color(0x070d1a);
    scene.fog = new THREE.Fog(0x070d1a, 5, 17);

    const woodTex = track(createWoodTexture("#3e2011", "#160904"));
    const rugTex = track(createRugTexture("#1e293b", "#f59e0b"));
    const plaqueTex = track(createDoorPlaqueTexture(recipientName, "OPEN FOR AN APOLOGY"));
    const neonTex = track(createNeonSignTexture("I left my heart here", "#fbbf24"));
    const frameTex = track(createPolaroidTexture(photos[0]?.url, photos[0]?.caption, "#f59e0b"));

    // Rainy porch + indoor hardwood floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 16),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 4.2),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 }),
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.012, 0.8);
    scene.add(rug);

    // Back wall + Neon + Framed memory photo
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x111a2e, roughness: 0.9 }),
    );
    backWall.position.set(0, 2.7, -3.2);
    scene.add(backWall);

    const neon = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.8),
      new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
    );
    neon.position.set(0, 2.9, -3.14);
    scene.add(neon);

    // Warm Porch Lamp outside
    const porchLamp = new THREE.PointLight(0xf59e0b, 3.5, 9);
    porchLamp.position.set(1.15, 2.35, 3.8);
    scene.add(porchLamp);

    // Partition & Wooden Door
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.85 });
    const divL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.2), wallMat);
    divL.position.set(-2.45, 2.7, 3.2);
    const divR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.2), wallMat);
    divR.position.set(2.45, 2.7, 3.2);
    const divT = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.6, 0.2), wallMat);
    divT.position.set(0, 4.05, 3.2);
    scene.add(divL, divR, divT);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.8, 0, 3.2);
    scene.add(doorPivot);

    const doorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.72, 0.1),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 }),
    );
    doorSlab.position.set(0.8, 1.36, 0);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.41),
      new THREE.MeshBasicMaterial({ map: plaqueTex }),
    );
    plaque.position.set(0.8, 1.66, 0.065);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), brassMat);
    knob.position.set(1.4, 1.2, 0.08);
    doorPivot.add(doorSlab, plaque, knob);

    // Cozy Coffee Table + Steaming Mug + Photo Frame + Padlocked Box inside room
    const tableTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.08, 1.25),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 }),
    );
    tableTop.position.set(0, 0.62, -0.3);
    const tableLegL = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.62, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x1c1917 }),
    );
    tableLegL.position.set(-0.95, 0.31, -0.3);
    const tableLegR = tableLegL.clone();
    tableLegR.position.x = 0.95;
    scene.add(tableTop, tableLegL, tableLegR);

    // Steaming mug on left of table
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.08, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 }),
    );
    mug.position.set(-0.75, 0.75, -0.2);
    scene.add(mug);

    const steamWisps = [-0.03, 0, 0.03].map((sx, i) => {
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }),
      );
      s.position.set(-0.75 + sx, 0.9 + i * 0.08, -0.2);
      scene.add(s);
      return s;
    });

    // Standing photo frame on right of table
    const photoFrame = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.65),
      new THREE.MeshBasicMaterial({ map: frameTex }),
    );
    photoFrame.position.set(0.75, 0.98, -0.45);
    photoFrame.rotation.y = -0.35;
    scene.add(photoFrame);

    // Velvet Apology Box in center of table
    const boxBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.45, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35 }),
    );
    boxBase.position.set(0, 0.88, -0.25);
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.77, 0.46, 0.12),
      brassMat,
    );
    ribbon.position.copy(boxBase.position);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.11, -0.63);
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.12, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 }),
    );
    lid.position.set(0, 0.05, 0.38);
    lidPivot.add(lid);
    scene.add(boxBase, ribbon, lidPivot);

    // Real 3D rain falling outside the door
    const rain = makeStarDust(260, 0x93c5fd, 0.045);
    rain.points.position.z = 4.2;
    scene.add(rain.points);

    camera.position.set(0, 1.48, 6.1);

    worldUpdate = (t, dt, state) => {
      const rAttr = rain.geo.getAttribute("position");
      for (let i = 0; i < rain.count; i += 1) {
        let ry = rAttr.getY(i) - dt * 5.6;
        if (ry < 0) ry = 4.5;
        rAttr.setY(i, ry);
      }
      rAttr.needsUpdate = true;

      steamWisps.forEach((s, i) => {
        s.position.y = 0.88 + ((t * 0.35 + i * 0.33) % 1) * 0.45;
      });

      const targetDoor = state.stage === "intro" ? 0 : -Math.PI * 0.68;
      doorPivot.rotation.y += (targetDoor - doorPivot.rotation.y) * 0.08;
      if (state.knockShake > 0) {
        doorPivot.rotation.z = Math.sin(t * 50) * 0.025 * state.knockShake;
      } else {
        doorPivot.rotation.z = 0;
      }

      const targetLid = state.stage === "open" ? -Math.PI * 0.72 : 0;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.09;

      const camZ = state.stage === "intro" ? 5.9 : state.stage === "question" ? 1.35 : 1.75;
      const camY = state.stage === "intro" ? 1.45 : 1.42;
      camera.position.z += (camZ - camera.position.z) * 0.045;
      camera.position.y += (camY - camera.position.y) * 0.05;
      camera.position.x += (state.yaw * 0.45 - camera.position.x) * 0.06;
      lookTarget.set(0, state.stage === "intro" ? 1.35 : 1.0, state.stage === "intro" ? 3.0 : -0.35);
      camera.lookAt(lookTarget);
    };
  }

  // ===========================================================================
  // 2. BIRTHDAY: Dark Hallway -> Light Switch Turns Room On -> Cake & Candles
  // ===========================================================================
  else if (worldMode === "birthday") {
    scene.background = new THREE.Color(0x040908);
    scene.fog = new THREE.Fog(0x040908, 6, 18);

    const neonTex = track(createNeonSignTexture(`Happy Birthday, ${recipientName}!`, "#fde047"));
    const photoTex = track(createPolaroidTexture(photos[0]?.url, photos[0]?.caption, "#fbbf24"));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      new THREE.MeshStandardMaterial({ color: 0x162926, roughness: 0.75 }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 5.5),
      new THREE.MeshStandardMaterial({ color: 0x0f2421, roughness: 0.85 }),
    );
    wall.position.set(0, 2.75, -2.5);
    scene.add(wall);

    const neonMat = new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, opacity: 0.15 });
    const neon = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.92), neonMat);
    neon.position.set(0, 2.85, -2.44);
    scene.add(neon);

    const framedPic = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.12),
      new THREE.MeshBasicMaterial({ map: photoTex }),
    );
    framedPic.position.set(-1.95, 1.9, -2.42);
    framedPic.rotation.y = 0.2;
    scene.add(framedPic);

    // Table & 2-Tier Cake
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.15, 0.75, 32),
      new THREE.MeshStandardMaterial({ color: 0x064e4b, roughness: 0.4 }),
    );
    table.position.set(0, 0.375, 0);
    scene.add(table);

    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.78, 0.42, 28),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 }),
    );
    tier1.position.y = 0.96;
    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.52, 0.36, 28),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 }),
    );
    tier2.position.y = 1.35;
    scene.add(tier1, tier2);

    const flames = [-0.18, 0, 0.18].map((cx, idx) => {
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.26, 10),
        brassMat,
      );
      candle.position.set(cx, 1.66, idx === 1 ? 0.09 : -0.05);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.048, 0.13, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      );
      flame.position.set(cx, 1.85, candle.position.z);
      scene.add(candle, flame);
      return flame;
    });

    // Gift box next to cake
    const giftBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.45, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x0d8a82, roughness: 0.3 }),
    );
    giftBox.position.set(-0.92, 0.98, 0.25);
    scene.add(giftBox);

    // Balloons
    const bColors = [0xf43f5e, 0xfbbf24, 0x34d399, 0x60a5fa];
    const balloons = [];
    for (let i = 0; i < 8; i += 1) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshStandardMaterial({ color: bColors[i % bColors.length], roughness: 0.2 }),
      );
      b.scale.set(1, 1.2, 1);
      b.position.set((i % 2 === 0 ? -1 : 1) * (1.5 + (i % 3) * 0.45), 1.9 + (i % 3) * 0.35, -1.3 + (i % 4) * 0.5);
      scene.add(b);
      balloons.push({ mesh: b, baseY: b.position.y, phase: i });
    }

    camera.position.set(0, 1.8, 4.3);

    worldUpdate = (t, _dt, state) => {
      const anyBlown = state.candlesLit.some((lit) => !lit);
      const roomBright = anyBlown || state.stage !== "intro";
      ambient.intensity += ((roomBright ? 0.78 : 0.16) - ambient.intensity) * 0.06;
      keyLight.intensity += ((roomBright ? 4.2 : 0.35) - keyLight.intensity) * 0.06;
      neonMat.opacity += ((roomBright ? 1.0 : 0.18) - neonMat.opacity) * 0.06;
      scene.background.lerp(new THREE.Color(roomBright ? 0x0b221e : 0x040808), 0.05);

      flames.forEach((f, idx) => {
        f.visible = state.candlesLit[idx];
        if (f.visible) f.scale.setScalar(0.92 + Math.sin(t * 14 + idx) * 0.15);
      });
      balloons.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(t * 1.5 + b.phase) * 0.1;
      });
      giftBox.rotation.y = state.stage === "open" ? t * 0.7 : 0.3;

      camera.position.x += (state.yaw * 0.65 - camera.position.x) * 0.06;
      const camZ = state.stage === "question" ? 3.1 : 4.2;
      camera.position.z += (camZ - camera.position.z) * 0.06;
      camera.lookAt(0, 1.35, 0);
    };
  }

  // ===========================================================================
  // 3. ANNIVERSARY: Moonlit Lake Dock & Rising Sky Lanterns
  // ===========================================================================
  else if (worldMode === "anniversary") {
    scene.background = new THREE.Color(0x060919);
    scene.fog = new THREE.Fog(0x060919, 6, 20);

    // Reflective Moonlit Water Surface
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ color: 0x09162e, roughness: 0.15, metalness: 0.75 }),
    );
    water.rotation.x = -Math.PI / 2;
    scene.add(water);

    // Wooden Dock Pier extending out over lake
    const woodTex = track(createWoodTexture("#3d2214", "#170a04"));
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.12, 5.5),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 }),
    );
    dock.position.set(0, 0.14, 1.6);
    scene.add(dock);

    // Glowing Hero Sky Lantern sitting on edge of dock -> ascends when stars lit / opened!
    const heroLantern = new THREE.Group();
    heroLantern.position.set(0, 0.65, 0);
    const lBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.22, 0.58, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xea580c,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.92,
      }),
    );
    const lLight = new THREE.PointLight(0xfbbf24, 0.5, 6);
    heroLantern.add(lBody, lLight);
    scene.add(heroLantern);

    // Distant rising sky lanterns across the lake
    const skyLanterns = [];
    for (let i = 0; i < 22; i += 1) {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.1, 0.28, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfbbf24 : 0xfb7185, transparent: true, opacity: 0.85 }),
      );
      m.position.set((Math.random() - 0.5) * 9, 0.4 + Math.random() * 4.5, -2.5 - Math.random() * 6);
      scene.add(m);
      skyLanterns.push({ mesh: m, speed: 0.15 + Math.random() * 0.25, phase: i });
    }

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    moon.position.set(-2.2, 3.8, -8);
    scene.add(moon);

    camera.position.set(0, 1.35, 4.3);

    worldUpdate = (t, dt, state) => {
      const progress = state.starsLit / 5;
      lBody.material.emissiveIntensity = 0.3 + progress * 1.4;
      lLight.intensity = 0.4 + progress * 4.2;

      const targetLanternY =
        state.stage === "open" ? 2.45 : state.starsLit >= 5 ? 1.55 : 0.65 + progress * 0.4;
      heroLantern.position.y += (targetLanternY - heroLantern.position.y) * 0.04;
      heroLantern.rotation.y = t * 0.35;

      skyLanterns.forEach((s) => {
        s.mesh.position.y += s.speed * dt;
        s.mesh.position.x += Math.sin(t + s.phase) * 0.002;
        if (s.mesh.position.y > 5.5) s.mesh.position.y = 0.2;
      });

      camera.position.x += (state.yaw * 0.6 - camera.position.x) * 0.06;
      camera.lookAt(0, heroLantern.position.y * 0.7 + 0.4, -2);
    };
  }

  // ===========================================================================
  // 4. MIDNIGHT: Two City Windows + Flying 3D Paper Airplane Across Miles
  // ===========================================================================
  else if (worldMode === "midnight") {
    scene.background = new THREE.Color(0x060818);
    scene.fog = new THREE.Fog(0x060818, 7, 20);

    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
    const leftTower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.2, 1.4), bldgMat);
    leftTower.position.set(-2.15, 1.1, -1.2);
    const rightTower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.8, 1.4), bldgMat);
    rightTower.position.set(2.15, 0.9, -1.2);
    scene.add(leftTower, rightTower);

    // Glowing bedroom windows in both cities
    const leftWin = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.75),
      new THREE.MeshBasicMaterial({ color: 0xfde68a }),
    );
    leftWin.position.set(-2.15, 2.2, -0.49);
    const rightWinMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const rightWin = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), rightWinMat);
    rightWin.position.set(2.15, 1.95, -0.49);
    scene.add(leftWin, rightWin);

    // Detailed 3D Origami Paper Airplane flying between the two windows!
    const planeGroup = new THREE.Group();
    const wingGeo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      0, 0, 0.45, -0.35, 0.08, -0.3, 0, -0.05, -0.25,
      0, 0, 0.45, 0, -0.05, -0.25, 0.35, 0.08, -0.3,
    ]);
    wingGeo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    wingGeo.computeVertexNormals();
    const planeMesh = new THREE.Mesh(
      wingGeo,
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.45, side: THREE.DoubleSide }),
    );
    planeGroup.add(planeMesh);
    planeGroup.position.set(-1.6, 2.2, 0.2);
    scene.add(planeGroup);

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    moon.position.set(0, 3.2, -4.5);
    scene.add(moon);

    camera.position.set(0, 1.85, 5.2);

    worldUpdate = (t, _dt, state) => {
      const flightActive = state.sealBroken || state.stage !== "intro";
      const progress = flightActive ? 1 : 0;
      const targetX = flightActive ? Math.sin(t * 0.9) * 1.4 : -1.5;
      const targetY = flightActive ? 2.1 + Math.cos(t * 1.4) * 0.35 : 2.15;
      planeGroup.position.x += (targetX - planeGroup.position.x) * 0.04;
      planeGroup.position.y += (targetY - planeGroup.position.y) * 0.04;
      planeGroup.rotation.y = flightActive ? Math.cos(t * 0.9) * 0.9 + Math.PI / 2 : Math.PI / 2.2;
      planeGroup.rotation.z = Math.sin(t * 2) * 0.15;

      rightWinMat.color.lerp(new THREE.Color(progress ? 0xfbbf24 : 0x334155), 0.05);
      camera.position.x += (state.yaw * 0.55 - camera.position.x) * 0.06;
      camera.lookAt(0, 1.85, -0.8);
    };
  }

  // ===========================================================================
  // 5. TRAIN: Moonlit Platform Step -> Sleeper Cabin Window -> Open Suitcase
  // ===========================================================================
  else if (worldMode === "train") {
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.Fog(0x050914, 5, 18);

    const woodTex = track(createWoodTexture("#4a2715", "#1c0e06"));
    const wallPhotoTex = track(createPolaroidTexture(photos[0]?.url, photos[0]?.caption, "#fbbf24"));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 4.8),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 }),
    );
    backWall.position.set(0, 2.4, -1.6);
    scene.add(backWall);

    // Wide Train Window looking outside to passing 3D pine silhouettes + lamps
    const winBg = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.65),
      new THREE.MeshBasicMaterial({ color: 0x030712 }),
    );
    winBg.position.set(0, 2.25, -1.52);
    scene.add(winBg);

    const passingPoles = [];
    for (let i = 0; i < 8; i += 1) {
      const pole = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.5, 0.02),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0x1e293b }),
      );
      pole.position.set(-1.4 + i * 0.42, 2.15, -1.48);
      scene.add(pole);
      passingPoles.push(pole);
    }

    // Framed photo pinned next to window
    const pinnedPic = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.78),
      new THREE.MeshBasicMaterial({ map: wallPhotoTex }),
    );
    pinnedPic.position.set(-2.15, 2.15, -1.52);
    pinnedPic.rotation.z = -0.06;
    scene.add(pinnedPic);

    // Seat & Hinged Leather Suitcase
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.5, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x064e4b, roughness: 0.75 }),
    );
    seat.position.set(0, 0.25, -0.35);
    scene.add(seat);

    const caseBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.48, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.45 }),
    );
    caseBody.position.set(0, 0.74, -0.3);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.98, -0.69);
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 0.14, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.4 }),
    );
    lid.position.set(0, 0.06, 0.39);
    lidPivot.add(lid);
    scene.add(caseBody, lidPivot);

    camera.position.set(0, 1.8, 4.9);

    worldUpdate = (t, dt, state) => {
      passingPoles.forEach((p) => {
        p.position.x += dt * (state.stage === "intro" ? 1.2 : 5.2);
        if (p.position.x > 1.5) p.position.x = -1.5;
      });
      const targetLid = state.stage === "open" ? -Math.PI * 0.68 : 0;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.09;

      const camZ = state.stage === "intro" ? 4.8 : state.stage === "question" ? 2.4 : 2.95;
      camera.position.z += (camZ - camera.position.z) * 0.05;
      camera.position.y += (1.65 + Math.sin(t * 3.5) * 0.015 - camera.position.y) * 0.08;
      camera.position.x += (state.yaw * 0.5 - camera.position.x) * 0.06;
      camera.lookAt(0, 1.45, -0.8);
    };
  }

  // ===========================================================================
  // 6. VINYL STUDIO: Sleeve Slides Out Vinyl -> Lands on Platter -> Tonearm Lowers
  // ===========================================================================
  else {
    scene.background = new THREE.Color(0x120b07);
    scene.fog = new THREE.Fog(0x120b07, 6, 18);

    const woodTex = track(createWoodTexture("#3f2213", "#180b04"));
    const coverTex = track(createPolaroidTexture(photos[0]?.url, photos[0]?.caption, "#fb923c"));
    const neonTex = track(createNeonSignTexture("Now Playing: Us", "#fb923c"));

    const neon = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.78),
      new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
    );
    neon.position.set(0, 2.75, -2.0);
    scene.add(neon);

    // Album Sleeve standing on left
    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.15, 0.06),
      new THREE.MeshBasicMaterial({ map: coverTex }),
    );
    sleeve.position.set(-1.35, 1.38, -0.35);
    sleeve.rotation.y = 0.35;
    scene.add(sleeve);

    // Turntable Console
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.24, 1.35),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.38 }),
    );
    plinth.position.set(0.25, 0.7, 0.1);
    scene.add(plinth);

    const platter = new THREE.Group();
    platter.position.set(0.05, 0.85, 0.1);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.03, 40),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.25, metalness: 0.65 }),
    );
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.035, 24), brassMat);
    platter.add(disc, label);
    scene.add(platter);

    const tonearm = new THREE.Group();
    tonearm.position.set(0.9, 0.9, -0.28);
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.68), brassMat);
    stick.position.z = 0.32;
    tonearm.add(stick);
    scene.add(tonearm);

    camera.position.set(0, 2.0, 4.1);

    worldUpdate = (t, dt, state) => {
      const playing = state.vinylSpinning || state.stage !== "intro";
      // Slide vinyl onto platter when playing starts!
      const targetPlatterX = playing ? 0.05 : -0.95;
      platter.position.x += (targetPlatterX - platter.position.x) * 0.07;

      if (playing) {
        platter.rotation.y -= dt * 2.5;
        tonearm.rotation.y += (0.36 - tonearm.rotation.y) * 0.07;
      } else {
        tonearm.rotation.y += (0 - tonearm.rotation.y) * 0.07;
      }

      camera.position.x += (state.yaw * 0.6 - camera.position.x) * 0.06;
      camera.lookAt(0, 1.25, 0);
    };
  }

  return {
    update(t, dt, state) {
      openGlow.intensity += ((state.stage === "open" ? 4.8 : 0) - openGlow.intensity) * 0.08;
      confetti.points.material.opacity +=
        ((state.stage === "open" ? 0.95 : 0) - confetti.points.material.opacity) * 0.08;
      if (state.stage === "open") {
        const attr = confetti.geo.getAttribute("position");
        for (let i = 0; i < confetti.count; i += 1) {
          let sy = attr.getY(i) + dt * (0.65 + (i % 4) * 0.25);
          if (sy > 4.2) sy = 0.4;
          attr.setY(i, sy);
        }
        attr.needsUpdate = true;
      }
      worldUpdate(t, dt, state);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
