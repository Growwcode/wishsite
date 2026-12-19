import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive Three.js 3D scene backing our emotional templates.
 * Supports 6 moods: lanterns, cosmos, heart, rain, fireflies, wishorbs.
 */
export default function ThreeGiftScene({
  sceneType = "heart",
  warmed = false,
  pulseSignal = 0,
  className = "",
}) {
  const containerRef = useRef(null);
  const pulseRef = useRef(0);
  const warmedRef = useRef(warmed);

  useEffect(() => {
    warmedRef.current = warmed;
  }, [warmed]);

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseRef.current = 1;
    }
  }, [pulseSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 5.2);

    // Soft lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);
    const keyLight = new THREE.PointLight(0xffd27d, 3.2, 20);
    keyLight.position.set(2.5, 3, 4);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x5eead4, 2.2, 20);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Shared ambient star/dust particle field
    const dustCount = sceneType === "rain" ? 260 : 220;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 8;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      dustSpeeds[i] = 0.4 + Math.random() * 1.1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));

    const dustColor =
      sceneType === "rain"
        ? 0x93c5fd
        : sceneType === "fireflies"
          ? 0x6ee7b7
          : sceneType === "heart"
            ? 0xfda4af
            : 0xfde68a;

    const dustMat = new THREE.PointsMaterial({
      color: dustColor,
      size: sceneType === "rain" ? 0.05 : 0.065,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Scene-specific 3D Hero Objects
    const extraAnimators = [];

    if (sceneType === "heart") {
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, 0.4);
      heartShape.bezierCurveTo(0, 0.4, -0.1, 0.85, -0.6, 0.85);
      heartShape.bezierCurveTo(-1.2, 0.85, -1.2, 0.1, -1.2, 0.1);
      heartShape.bezierCurveTo(-1.2, -0.45, -0.65, -0.95, 0, -1.35);
      heartShape.bezierCurveTo(0.65, -0.95, 1.2, -0.45, 1.2, 0.1);
      heartShape.bezierCurveTo(1.2, 0.1, 1.2, 0.85, 0.6, 0.85);
      heartShape.bezierCurveTo(0.15, 0.85, 0, 0.4, 0, 0.4);

      const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 2,
        bevelSize: 0.14,
        bevelThickness: 0.14,
      });
      heartGeo.center();

      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0x4c0519,
        roughness: 0.22,
        metalness: 0.45,
      });
      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.scale.setScalar(1.05);
      group.add(heartMesh);

      const haloGeo = new THREE.TorusGeometry(1.75, 0.02, 16, 80);
      const haloMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        metalness: 0.8,
        roughness: 0.2,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2.6;
      group.add(halo);

      extraAnimators.push((t) => {
        const beat = 1 + Math.sin(t * 3.1) * 0.05 + pulseRef.current * 0.22;
        heartMesh.scale.setScalar(1.02 * beat);
        halo.rotation.z = t * 0.35;
      });
    } else if (sceneType === "lanterns") {
      const lanterns = [];
      const lanternGeo = new THREE.CylinderGeometry(0.22, 0.15, 0.42, 12, 1, false);
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xea580c,
          emissiveIntensity: 0.9,
          roughness: 0.3,
          transparent: true,
          opacity: 0.92,
        });
        const mesh = new THREE.Mesh(lanternGeo, mat);
        mesh.position.set(
          (Math.random() - 0.5) * 4.5,
          (Math.random() - 0.5) * 4.5,
          (Math.random() - 0.5) * 2.5,
        );
        const speed = 0.22 + Math.random() * 0.28;
        const swayOffset = Math.random() * Math.PI * 2;
        lanterns.push({ mesh, speed, swayOffset });
        group.add(mesh);
      }
      extraAnimators.push((t, dt) => {
        const boost = 1 + pulseRef.current * 2.4;
        for (const item of lanterns) {
          item.mesh.position.y += item.speed * boost * dt;
          item.mesh.position.x += Math.sin(t + item.swayOffset) * 0.0025;
          if (item.mesh.position.y > 2.9) {
            item.mesh.position.y = -2.8;
            item.mesh.position.x = (Math.random() - 0.5) * 4.5;
          }
        }
      });
    } else if (sceneType === "cosmos") {
      const globeGeo = new THREE.SphereGeometry(1.15, 28, 28);
      const globeMat = new THREE.MeshStandardMaterial({
        color: 0x1e1b4b,
        emissive: 0x312e81,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      const globe = new THREE.Mesh(globeGeo, globeMat);
      group.add(globe);

      const coreGeo = new THREE.SphereGeometry(0.95, 24, 24);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x172554,
        emissive: 0x1e1b4b,
        roughness: 0.5,
      });
      group.add(new THREE.Mesh(coreGeo, coreMat));

      const beaconGeo = new THREE.SphereGeometry(0.08, 16, 16);
      const b1 = new THREE.Mesh(
        beaconGeo,
        new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      );
      b1.position.set(-0.92, 0.48, 0.52);
      const b2 = new THREE.Mesh(
        beaconGeo,
        new THREE.MeshBasicMaterial({ color: 0xf9a8d4 }),
      );
      b2.position.set(0.92, -0.25, 0.65);
      group.add(b1, b2);

      const curve = new THREE.QuadraticBezierCurve3(
        b1.position.clone(),
        new THREE.Vector3(0, 1.45, 1.15),
        b2.position.clone(),
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.022, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
      const arc = new THREE.Mesh(tubeGeo, tubeMat);
      group.add(arc);

      extraAnimators.push((t) => {
        const s = 1 + pulseRef.current * 0.14;
        group.scale.setScalar(s);
        globe.rotation.y = t * 0.18;
      });
    } else if (sceneType === "rain") {
      const crystalGeo = new THREE.OctahedronGeometry(0.95, 1);
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: 0x1d4ed8,
        roughness: 0.18,
        metalness: 0.6,
        flatShading: true,
      });
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      group.add(crystal);

      const ringGeo = new THREE.TorusGeometry(1.45, 0.025, 12, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.2;
      group.add(ring);

      extraAnimators.push((t) => {
        const isWarm = warmedRef.current;
        crystalMat.color.lerp(new THREE.Color(isWarm ? 0xfbbf24 : 0x60a5fa), 0.06);
        crystalMat.emissive.lerp(new THREE.Color(isWarm ? 0xd97706 : 0x1d4ed8), 0.06);
        ringMat.color.lerp(new THREE.Color(isWarm ? 0xfde68a : 0x93c5fd), 0.06);
        dustMat.color.lerp(new THREE.Color(isWarm ? 0xfde68a : 0x93c5fd), 0.06);
        crystal.rotation.y = t * 0.45;
        crystal.position.y = Math.sin(t * 1.5) * 0.12;
        ring.rotation.z = -t * 0.3;
      });
    } else if (sceneType === "fireflies") {
      const orbs = [];
      const orbGeo = new THREE.SphereGeometry(0.09, 12, 12);
      for (let i = 0; i < 18; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x6ee7b7 : 0xfde68a,
          transparent: true,
          opacity: 0.9,
        });
        const orb = new THREE.Mesh(orbGeo, mat);
        orb.position.set(
          (Math.random() - 0.5) * 4.5,
          (Math.random() - 0.5) * 3.5,
          (Math.random() - 0.5) * 2.5,
        );
        orbs.push({
          orb,
          phase: Math.random() * Math.PI * 2,
          rx: 0.3 + Math.random() * 0.8,
          ry: 0.2 + Math.random() * 0.6,
          base: orb.position.clone(),
        });
        group.add(orb);
      }

      const centerOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 24, 24),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          roughness: 0.2,
          metalness: 0.3,
        }),
      );
      group.add(centerOrb);

      extraAnimators.push((t) => {
        const boost = 1 + pulseRef.current * 0.3;
        centerOrb.scale.setScalar((1 + Math.sin(t * 2) * 0.06) * boost);
        for (const item of orbs) {
          item.orb.position.x = item.base.x + Math.sin(t * 0.9 + item.phase) * item.rx;
          item.orb.position.y = item.base.y + Math.cos(t * 0.8 + item.phase) * item.ry;
        }
      });
    } else {
      // "wishorbs"
      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.035, 16, 80),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xb45309,
          metalness: 0.85,
          roughness: 0.15,
        }),
      );
      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.0, 0.025, 16, 80),
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: 0xd97706,
          metalness: 0.8,
          roughness: 0.2,
        }),
      );
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.58, 1),
        new THREE.MeshStandardMaterial({
          color: 0xfef3c7,
          emissive: 0xf59e0b,
          roughness: 0.2,
          metalness: 0.5,
        }),
      );
      group.add(ring1, ring2, core);

      extraAnimators.push((t) => {
        const boost = 1 + pulseRef.current * 0.22;
        core.scale.setScalar(boost);
        core.rotation.y = t * 0.6;
        ring1.rotation.x = t * 0.4;
        ring1.rotation.y = t * 0.25;
        ring2.rotation.y = -t * 0.5;
        ring2.rotation.z = t * 0.3;
      });
    }

    // Pointer interaction (smooth parallax + drag tilt)
    let targetRotX = 0;
    let targetRotY = 0;
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = nx * 0.55;
      targetRotX = ny * 0.35;
    };
    const handleClick = () => {
      pulseRef.current = 1;
    };
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("click", handleClick);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let prev = performance.now();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const t = now / 1000;

      pulseRef.current = Math.max(0, pulseRef.current - dt * 1.8);

      group.rotation.y += (targetRotY + t * 0.22 - group.rotation.y) * 0.05;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.05;

      const posAttr = dustGeo.getAttribute("position");
      for (let i = 0; i < dustCount; i++) {
        let y = posAttr.getY(i);
        if (sceneType === "rain") {
          y -= dustSpeeds[i] * dt * (warmedRef.current ? 0.5 : 3.2);
          if (y < -3.2) y = 3.2;
        } else {
          y += dustSpeeds[i] * dt * 0.25 * (1 + pulseRef.current * 3);
          if (y > 3.2) y = -3.2;
        }
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      for (const fn of extraAnimators) {
        fn(t, dt);
      }

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("click", handleClick);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [sceneType]);

  return (
    <div
      ref={containerRef}
      className={`cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D scene"
    />
  );
}
