import {
  BookOpen,
  ChevronRight,
  Disc3,
  Flame,
  Gift,
  Heart,
  LayoutGrid,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Ticket,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  playKnockSound,
  playUnlockChime,
  startAmbientMusic,
  stopAmbientMusic,
} from "../lib/audio";
import {
  createDoorPlaqueTexture,
  createNeonSignTexture,
  createPolaroidTexture,
  createRugTexture,
  createWoodTexture,
} from "../lib/threeTextures";

const DEFAULT_WORDS = {
  apology: [
    "I'm really sorry 🥺",
    "You mean the world to me",
    "I shouldn't have hurt you",
    "Please forgive me?",
    "I choose you over my pride",
  ],
  birthday: [
    "Happy Birthday! 🎂",
    "Make a huge wish ✨",
    "So proud of who you are",
    "You deserve every bright day",
    "Cheers to your best year yet",
  ],
  anniversary: [
    "Still falling for you 💖",
    "You are written in my stars",
    "Forever my favourite person",
    "Thank you for staying",
    "Every ordinary day with you ✨",
  ],
  midnight: [
    "I miss you so much 🌙",
    "Sealed across the miles",
    "Sending a 5-minute hug",
    "You are never alone",
    "Counting sleeps until we meet ✨",
  ],
  train: [
    "Next stop: your arms 🚆",
    "Worth every mile between us",
    "Window seat always yours",
    "Coming home to you ✨",
  ],
  vinyl: [
    "You are my favourite song 🎵",
    "Track 01: Us forever",
    "On repeat at 2 AM",
    "Nobody else sounds like home 💖",
  ],
};

function resolveWorldMode(gift) {
  const slug = (gift?.templateSlug || gift?.slug || "").toLowerCase();
  const style = (gift?.previewStyle || "").toLowerCase();
  if (slug.includes("train") || style.includes("train")) return "train";
  if (slug.includes("vinyl") || style.includes("vinyl")) return "vinyl";
  if (slug.includes("birthday") || style.includes("birthday")) return "birthday";
  if (slug.includes("memory") || style.includes("anniversary")) return "anniversary";
  if (slug.includes("midnight") || style.includes("midnight")) return "midnight";
  return "apology";
}

/**
 * 6 Distinct, User-Friendly & Readable 3D Interactive Gift Experiences:
 * - apology: Knock twice on 3D door -> enter rainy candlelit room -> secret question -> gift box popups
 * - birthday: 3D 2-tier cake -> blow 3 candles -> secret question -> 3D confetti & birthday box
 * - anniversary: 3D starry night -> tap 5 stars to draw a golden constellation -> secret question -> memory burst
 * - midnight: Orbiting 3D wax-sealed Time Capsule -> break wax seal -> secret question -> capsule opens
 * - train: Vintage boarding pass -> live 3D moving night train cabin -> secret ticket question -> suitcase opens
 * - vinyl: Spinning 3D turntable -> play Side A memory tracks -> unlock Hidden Track via secret question
 */
export default function ThreeStoryRoom({
  gift,
  allowReaction = false,
  onSubmitReaction,
  compact = false,
  forcedStage,
}) {
  const containerRef = useRef(null);
  const worldMode = useMemo(() => resolveWorldMode(gift), [gift]);

  const [stage, setStage] = useState("intro"); // "intro" | "active" | "question" | "open"
  const [knocks, setKnocks] = useState(0);
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [starsLit, setStarsLit] = useState(0);
  const [sealBroken, setSealBroken] = useState(false);
  const [vinylSpinning, setVinylSpinning] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);

  const [overlayView, setOverlayView] = useState("popups"); // "popups" | "all" | "letter" | "react"
  const [popupFilter, setPopupFilter] = useState(
    gift?.secretQuestion?.popupMode || "mixed",
  );
  const [streamPaused, setStreamPaused] = useState(false);
  const [popupCursor, setPopupCursor] = useState(0);

  const [answerInput, setAnswerInput] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [playingMusic, setPlayingMusic] = useState(false);

  const [reactionEmoji, setReactionEmoji] = useState("❤️");
  const [reactionMsg, setReactionMsg] = useState("");
  const [reactionSent, setReactionSent] = useState(false);
  const [sendingReaction, setSendingReaction] = useState(false);

  // Sync refs for Three.js animation loop
  const stageRef = useRef(stage);
  const candlesRef = useRef(candlesLit);
  const starsRef = useRef(starsLit);
  const sealRef = useRef(sealBroken);
  const vinylRef = useRef(vinylSpinning);
  const knockShakeRef = useRef(0);
  const boxShakeRef = useRef(0);

  useEffect(() => {
    if (!forcedStage) return;
    if (forcedStage === "door") setStage("intro");
    else if (forcedStage === "room") setStage("active");
    else setStage(forcedStage);
  }, [forcedStage]);

  useEffect(() => {
    if (gift?.secretQuestion?.popupMode) {
      setPopupFilter(gift.secretQuestion.popupMode);
    }
  }, [gift?.secretQuestion?.popupMode]);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);
  useEffect(() => {
    candlesRef.current = candlesLit;
  }, [candlesLit]);
  useEffect(() => {
    starsRef.current = starsLit;
  }, [starsLit]);
  useEffect(() => {
    sealRef.current = sealBroken;
  }, [sealBroken]);
  useEffect(() => {
    vinylRef.current = vinylSpinning;
  }, [vinylSpinning]);

  useEffect(() => {
    return () => {
      stopAmbientMusic();
    };
  }, []);

  const secretQ = gift?.secretQuestion || {};
  const questionEnabled = secretQ.enabled !== false && Boolean(secretQ.prompt);
  const recipientName = gift?.recipientName || "You";
  const senderName = gift?.senderName || "Someone special";
  const headlineText = gift?.headline || "Made just for you";

  const popupWords = useMemo(() => {
    if (secretQ.popupWords?.length) return secretQ.popupWords;
    return DEFAULT_WORDS[worldMode] || DEFAULT_WORDS.apology;
  }, [secretQ.popupWords, worldMode]);

  const photos = useMemo(
    () =>
      gift?.photos?.length
        ? gift.photos
        : [
            {
              url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
              caption: "Our favourite memory",
            },
            {
              url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
              caption: "Always us",
            },
          ],
    [gift?.photos],
  );

  // Build crisp readable pop-up deck combining words & photos per popupFilter
  const popDeck = useMemo(() => {
    const wordCards = popupWords.map((w, i) => ({
      id: `w-${i}`,
      kind: "word",
      text: w,
    }));
    const photoCards = photos.map((p, i) => ({
      id: `p-${i}`,
      kind: "photo",
      url: p.url,
      caption: p.caption || "Us",
    }));

    if (popupFilter === "words") return wordCards;
    if (popupFilter === "photos") return photoCards;

    const merged = [];
    const maxLen = Math.max(wordCards.length, photoCards.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (wordCards[i]) merged.push(wordCards[i]);
      if (photoCards[i]) merged.push(photoCards[i]);
    }
    return merged.length ? merged : wordCards;
  }, [popupWords, photos, popupFilter]);

  // Continuous, calm, ultra-readable card pop-up timer once opened
  useEffect(() => {
    if (stage !== "open" || streamPaused || popDeck.length <= 1) return;
    const timer = setInterval(() => {
      setPopupCursor((c) => (c + 1) % popDeck.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [stage, streamPaused, popDeck.length]);

  useEffect(() => {
    setPopupCursor(0);
  }, [popupFilter, stage]);

  // Three.js Background & Hero 3D Scene for Each Distinct World
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 580;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const bgHex =
      worldMode === "apology"
        ? 0x0b1222
        : worldMode === "birthday"
          ? 0x0a211e
          : worldMode === "anniversary"
            ? 0x070a1c
            : worldMode === "midnight"
              ? 0x110b22
              : worldMode === "train"
                ? 0x080f1e
                : 0x140d09;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 6.5, 18);

    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 45);
    camera.position.set(0, 1.3, 5.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.PointLight(0xfde68a, 3.6, 16);
    keyLight.position.set(1.8, 3.2, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(
      worldMode === "anniversary"
        ? 0xf472b6
        : worldMode === "midnight"
          ? 0xa78bfa
          : 0x2dd4bf,
      2.4,
      14,
    );
    rimLight.position.set(-2.5, 1.8, 2.5);
    scene.add(rimLight);

    const openGlow = new THREE.PointLight(0xfbbf24, 0, 7);
    openGlow.position.set(0, 1.2, 0.5);
    scene.add(openGlow);

    // Ambient floating star/dust particles shared across all 6 worlds
    const dustCount = worldMode === "apology" ? 220 : 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 1] = Math.random() * 5.2 - 0.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: worldMode === "apology" ? 0x93c5fd : 0xfde68a,
      size: worldMode === "apology" ? 0.045 : 0.055,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    const disposables = [];
    const animHooks = [];

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.85,
      roughness: 0.2,
    });

    // =========================================================================
    // WORLD 1: APOLOGY — KNOCK TWICE DOOR + RAINY CANDLELIT ROOM + VELVET BOX
    // =========================================================================
    if (worldMode === "apology") {
      const woodTex = createWoodTexture("#3d2010", "#140903");
      const rugTex = createRugTexture("#1e293b", "#fbbf24");
      const plaqueTex = createDoorPlaqueTexture(recipientName, "RAINY NIGHT TRUCE");
      const neonTex = createNeonSignTexture("I left my heart here", "#fbbf24");
      disposables.push(woodTex, rugTex, plaqueTex, neonTex);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 13),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 }),
      );
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);

      const rug = new THREE.Mesh(
        new THREE.CircleGeometry(1.75, 36),
        new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 }),
      );
      rug.rotation.x = -Math.PI / 2;
      rug.position.y = 0.01;
      scene.add(rug);

      const backWall = new THREE.Mesh(
        new THREE.PlaneGeometry(9.5, 5.2),
        new THREE.MeshStandardMaterial({ color: 0x131d33, roughness: 0.9 }),
      );
      backWall.position.set(0, 2.5, -3.2);
      scene.add(backWall);

      const neon = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.8),
        new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
      );
      neon.position.set(0, 2.75, -3.14);
      scene.add(neon);

      // Door partition
      const wallFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const leftDiv = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5, 0.2), wallFrameMat);
      leftDiv.position.set(-2.45, 2.5, 3.2);
      const rightDiv = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5, 0.2), wallFrameMat);
      rightDiv.position.set(2.45, 2.5, 3.2);
      const topDiv = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 0.2), wallFrameMat);
      topDiv.position.set(0, 3.85, 3.2);
      scene.add(leftDiv, rightDiv, topDiv);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(-0.8, 0, 3.2);
      scene.add(doorPivot);

      const doorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 2.65, 0.1),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.5 }),
      );
      doorMesh.position.set(0.8, 1.32, 0);
      doorPivot.add(doorMesh);

      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.41),
        new THREE.MeshBasicMaterial({ map: plaqueTex }),
      );
      plaque.position.set(0.8, 1.62, 0.065);
      doorPivot.add(plaque);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), brassMat);
      knob.position.set(1.42, 1.2, 0.08);
      doorPivot.add(knob);

      // Velvet Gift Box inside room
      const boxGroup = new THREE.Group();
      const boxBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.65, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35 }),
      );
      boxBase.position.y = 0.48;
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.81, -0.48);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, 0.14, 1.02),
        new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.3 }),
      );
      lid.position.set(0, 0.06, 0.48);
      lidPivot.add(lid);
      boxGroup.add(boxBase, lidPivot);
      scene.add(boxGroup);

      animHooks.push((t, dt, curStage) => {
        const targetDoor = curStage === "intro" ? 0 : -Math.PI * 0.68;
        doorPivot.rotation.y += (targetDoor - doorPivot.rotation.y) * 0.09;
        if (knockShakeRef.current > 0) {
          knockShakeRef.current = Math.max(0, knockShakeRef.current - dt * 5);
          doorPivot.rotation.z = Math.sin(t * 50) * 0.025 * knockShakeRef.current;
        } else {
          doorPivot.rotation.z = 0;
        }
        const targetLid = curStage === "open" ? -Math.PI * 0.72 : 0;
        lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.09;
        const camZ = curStage === "intro" ? 5.85 : curStage === "question" ? 2.15 : 2.75;
        camera.position.z += (camZ - camera.position.z) * 0.06;
        camera.position.y += ((curStage === "intro" ? 1.4 : 1.35) - camera.position.y) * 0.06;
        camera.lookAt(0, 1.15, 0);
      });
    }

    // =========================================================================
    // WORLD 2: BIRTHDAY — 3D 2-TIER CAKE + 3 CANDLES + BALLOONS + CONFETTI
    // =========================================================================
    else if (worldMode === "birthday") {
      const neonTex = createNeonSignTexture(`Happy Birthday, ${recipientName}!`, "#fde047");
      disposables.push(neonTex);

      const cakeGroup = new THREE.Group();
      cakeGroup.position.set(0, 0.3, 0);
      scene.add(cakeGroup);

      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 0.85, 0.25, 32),
        new THREE.MeshStandardMaterial({ color: 0x064e4b, roughness: 0.35 }),
      );
      stand.position.y = 0.12;
      const tier1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.98, 0.55, 32),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 }),
      );
      tier1.position.y = 0.52;
      const frosting = new THREE.Mesh(
        new THREE.CylinderGeometry(0.98, 0.98, 0.12, 32),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 }),
      );
      frosting.position.y = 0.78;
      const tier2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.65, 0.45, 32),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 }),
      );
      tier2.position.y = 1.04;
      cakeGroup.add(stand, tier1, frosting, tier2);

      const flames = [-0.24, 0, 0.24].map((cx, i) => {
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 0.32, 12),
          brassMat,
        );
        stick.position.set(cx, 1.42, i === 1 ? 0.12 : -0.06);
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.055, 0.15, 12),
          new THREE.MeshBasicMaterial({ color: 0xfde047 }),
        );
        flame.position.set(cx, 1.66, stick.position.z);
        cakeGroup.add(stick, flame);
        return flame;
      });

      const neon = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, 0.85),
        new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
      );
      neon.position.set(0, 2.7, -2.5);
      scene.add(neon);

      const balloons = [];
      const bColors = [0xf43f5e, 0xfbbf24, 0x34d399, 0x60a5fa, 0xa855f7];
      for (let i = 0; i < 8; i += 1) {
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 18, 18),
          new THREE.MeshStandardMaterial({ color: bColors[i % bColors.length], roughness: 0.25 }),
        );
        b.scale.set(1, 1.2, 1);
        b.position.set(
          (i % 2 === 0 ? -1 : 1) * (1.5 + (i % 3) * 0.45),
          1.4 + (i % 3) * 0.45,
          -1.5 + (i % 4) * 0.6,
        );
        scene.add(b);
        balloons.push({ mesh: b, baseY: b.position.y, phase: i });
      }

      animHooks.push((t, _dt, curStage) => {
        cakeGroup.rotation.y = Math.sin(t * 0.5) * 0.25;
        flames.forEach((f, idx) => {
          f.visible = candlesRef.current[idx];
          if (f.visible) f.scale.setScalar(0.9 + Math.sin(t * 14 + idx) * 0.16);
        });
        balloons.forEach((b) => {
          b.mesh.position.y = b.baseY + Math.sin(t * 1.6 + b.phase) * 0.12;
        });
        const camZ = curStage === "question" ? 3.2 : 4.2;
        camera.position.z += (camZ - camera.position.z) * 0.06;
        camera.position.y += (1.75 - camera.position.y) * 0.06;
        camera.lookAt(0, 1.25, 0);
      });
    }

    // =========================================================================
    // WORLD 3: ANNIVERSARY — 3D CONNECT THE STARS CONSTELLATION HEART
    // =========================================================================
    else if (worldMode === "anniversary") {
      const starCoords = [
        [-1.35, 1.85, 0],
        [-0.75, 2.55, 0],
        [0, 1.95, 0],
        [0.75, 2.55, 0],
        [1.35, 1.85, 0],
        [0, 0.75, 0],
      ];
      const starMeshes = starCoords.map(([x, y, z]) => {
        const m = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfda4af,
            emissive: 0x9f1239,
            emissiveIntensity: 0.9,
          }),
        );
        m.position.set(x, y, z);
        scene.add(m);
        return m;
      });

      const linePts = starCoords.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const lineGeo = new THREE.BufferGeometry().setFromPoints([...linePts, linePts[0]]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
      const constellationLine = new THREE.Line(lineGeo, lineMat);
      constellationLine.geometry.setDrawRange(0, 0);
      scene.add(constellationLine);

      const heartRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.025, 12, 80),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, metalness: 0.8 }),
      );
      heartRing.position.set(0, 1.75, -0.3);
      scene.add(heartRing);

      animHooks.push((t, _dt, curStage) => {
        const lit = starsRef.current;
        constellationLine.geometry.setDrawRange(
          0,
          curStage === "open" ? 7 : Math.min(lit + 1, 7),
        );
        starMeshes.forEach((m, idx) => {
          const active = curStage === "open" || idx < lit;
          m.rotation.y = t * 1.4 + idx;
          m.scale.setScalar(active ? 1.35 + Math.sin(t * 4 + idx) * 0.12 : 0.72);
        });
        heartRing.rotation.z = t * 0.25;
        camera.position.z += (4.8 - camera.position.z) * 0.06;
        camera.position.y += (1.7 - camera.position.y) * 0.06;
        camera.lookAt(0, 1.65, 0);
      });
    }

    // =========================================================================
    // WORLD 4: MIDNIGHT — WAX-SEALED 3D TIME CAPSULE VAULT
    // =========================================================================
    else if (worldMode === "midnight") {
      const capsuleGroup = new THREE.Group();
      capsuleGroup.position.set(0, 1.45, 0);
      scene.add(capsuleGroup);

      const bottomCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.55, 0.85, 32),
        new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.55, roughness: 0.25 }),
      );
      bottomCap.position.y = -0.35;

      const topCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.65, 0.85, 32),
        new THREE.MeshStandardMaterial({ color: 0x4c1d95, metalness: 0.55, roughness: 0.25 }),
      );
      topCap.position.y = 0.42;

      const ringBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.7, 0.06, 16, 48),
        brassMat,
      );
      ringBand.rotation.x = Math.PI / 2;

      const waxSeal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x881337, roughness: 0.35 }),
      );
      waxSeal.rotation.x = Math.PI / 2;
      waxSeal.position.set(0, 0.04, 0.68);

      capsuleGroup.add(bottomCap, topCap, ringBand, waxSeal);

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      );
      moon.position.set(-1.9, 2.75, -3.2);
      scene.add(moon);

      animHooks.push((t, _dt, curStage) => {
        capsuleGroup.rotation.y = t * 0.45;
        capsuleGroup.position.y = 1.45 + Math.sin(t * 1.4) * 0.08;
        waxSeal.visible = !sealRef.current && curStage !== "open";
        const targetTopY = curStage === "open" ? 1.15 : sealRef.current ? 0.62 : 0.42;
        const targetBotY = curStage === "open" ? -0.95 : -0.35;
        topCap.position.y += (targetTopY - topCap.position.y) * 0.08;
        bottomCap.position.y += (targetBotY - bottomCap.position.y) * 0.08;
        camera.position.z += (4.4 - camera.position.z) * 0.06;
        camera.position.y += (1.5 - camera.position.y) * 0.06;
        camera.lookAt(0, 1.45, 0);
      });
    }

    // =========================================================================
    // WORLD 5: TRAIN — NIGHT TRAIN WINDOW + STREAKING CITY LIGHTS + SUITCASE
    // =========================================================================
    else if (worldMode === "train") {
      const woodTex = createWoodTexture("#4a2715", "#1c0e06");
      disposables.push(woodTex);

      const cabinWall = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 5),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }),
      );
      cabinWall.position.set(0, 2.1, -1.6);
      scene.add(cabinWall);

      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 1.9, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.5 }),
      );
      winFrame.position.set(0, 2.15, -1.52);
      const winGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 1.6),
        new THREE.MeshBasicMaterial({ color: 0x030712 }),
      );
      winGlass.position.set(0, 2.15, -1.44);
      scene.add(winFrame, winGlass);

      const streaks = [];
      for (let i = 0; i < 10; i += 1) {
        const s = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.06, 0.02),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0x60a5fa }),
        );
        s.position.set(-1.3 + i * 0.3, 1.6 + (i % 4) * 0.32, -1.41);
        scene.add(s);
        streaks.push(s);
      }

      // Vintage leather suitcase on seat
      const suitcase = new THREE.Group();
      suitcase.position.set(0, 0.55, 0.25);
      const caseBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.52, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.45 }),
      );
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.54, 0.88), brassMat);
      strapL.position.x = -0.35;
      const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.54, 0.88), brassMat);
      strapR.position.x = 0.35;
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.26, -0.42);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.14, 0.88),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.4 }),
      );
      lid.position.set(0, 0.06, 0.42);
      lidPivot.add(lid);
      suitcase.add(caseBody, strapL, strapR, lidPivot);
      scene.add(suitcase);

      animHooks.push((_t, dt, curStage) => {
        streaks.forEach((s) => {
          s.position.x += dt * 4.8;
          if (s.position.x > 1.35) s.position.x = -1.35;
        });
        const targetLid = curStage === "open" ? -Math.PI * 0.65 : 0;
        lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.09;
        const camZ = curStage === "intro" ? 4.8 : 3.5;
        camera.position.z += (camZ - camera.position.z) * 0.06;
        camera.position.y += (1.55 - camera.position.y) * 0.06;
        camera.lookAt(0, 1.35, -0.5);
      });
    }

    // =========================================================================
    // WORLD 6: VINYL STUDIO — 3D TURNTABLE + SPINNING VINYL + FRAMED ALBUM ART
    // =========================================================================
    else if (worldMode === "vinyl") {
      const woodTex = createWoodTexture("#3f2213", "#180b04");
      const neonTex = createNeonSignTexture("Now Playing: Us", "#fb923c");
      const coverTex = createPolaroidTexture(photos[0]?.url, photos[0]?.caption, "#fb923c");
      disposables.push(woodTex, neonTex, coverTex);

      const neon = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 0.78),
        new THREE.MeshBasicMaterial({ map: neonTex, transparent: true }),
      );
      neon.position.set(0, 2.7, -2.1);
      scene.add(neon);

      const coverArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.12),
        new THREE.MeshBasicMaterial({ map: coverTex }),
      );
      coverArt.position.set(-1.35, 1.85, -1.8);
      coverArt.rotation.y = 0.25;
      scene.add(coverArt);

      const deckGroup = new THREE.Group();
      deckGroup.position.set(0, 0.7, 0.2);
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.22, 1.35),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.4 }),
      );
      const platter = new THREE.Group();
      platter.position.set(-0.18, 0.14, 0);
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.03, 40),
        new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.25, metalness: 0.6 }),
      );
      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.035, 28),
        brassMat,
      );
      platter.add(disc, label);

      const tonearm = new THREE.Group();
      tonearm.position.set(0.68, 0.2, -0.35);
      const armStick = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.68), brassMat);
      armStick.position.z = 0.32;
      tonearm.add(armStick);

      deckGroup.add(plinth, platter, tonearm);
      scene.add(deckGroup);

      animHooks.push((t, dt, curStage) => {
        const spinning = vinylRef.current || curStage === "open";
        if (spinning) {
          platter.rotation.y -= dt * 2.4;
          tonearm.rotation.y += (0.35 - tonearm.rotation.y) * 0.08;
        } else {
          tonearm.rotation.y += (0 - tonearm.rotation.y) * 0.08;
        }
        deckGroup.rotation.x = 0.28;
        deckGroup.rotation.y = Math.sin(t * 0.4) * 0.14;
        camera.position.z += (3.85 - camera.position.z) * 0.06;
        camera.position.y += (1.75 - camera.position.y) * 0.06;
        camera.lookAt(0, 1.15, 0);
      });
    }

    // Celebration Sparkle & Confetti Fountain when Unlocked (`open`)
    const sparkCount = 150;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i += 1) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 3.4;
      sparkPos[i * 3 + 1] = 0.5 + Math.random() * 2.8;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      sparkVel[i] = 0.45 + Math.random() * 1.1;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: worldMode === "birthday" ? 0xfde047 : 0xfbbf24,
      size: 0.09,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(sparkGeo, sparkMat));

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth || 380;
      const nh = container.clientHeight || 580;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let prev = performance.now();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const t = now / 1000;
      const curStage = stageRef.current;

      // Ambient rain or drifting stardust
      const dAttr = dustGeo.getAttribute("position");
      for (let i = 0; i < dustCount; i += 1) {
        let dy = dAttr.getY(i);
        dy += worldMode === "apology" ? -dt * 3.2 : dt * 0.25;
        if (dy < -0.5) dy = 4.7;
        if (dy > 4.7) dy = -0.5;
        dAttr.setY(i, dy);
      }
      dAttr.needsUpdate = true;

      openGlow.intensity += ((curStage === "open" ? 4.5 : 0) - openGlow.intensity) * 0.08;
      sparkMat.opacity += ((curStage === "open" ? 0.92 : 0) - sparkMat.opacity) * 0.08;

      if (curStage === "open") {
        const sAttr = sparkGeo.getAttribute("position");
        for (let i = 0; i < sparkCount; i += 1) {
          let sy = sAttr.getY(i) + sparkVel[i] * dt;
          if (sy > 3.6) sy = 0.5;
          sAttr.setY(i, sy);
        }
        sAttr.needsUpdate = true;
      }

      for (const hook of animHooks) {
        hook(t, dt, curStage);
      }

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [worldMode, recipientName, photos]);

  // Helper to transition into Question or Open
  const proceedToLock = () => {
    if (questionEnabled) {
      setStage("question");
    } else {
      playUnlockChime();
      setStage("open");
      setOverlayView("popups");
    }
  };

  const handleKnock = () => {
    if (stage !== "intro") return;
    playKnockSound();
    knockShakeRef.current = 1;
    const next = knocks + 1;
    setKnocks(next);
    if (next >= 2) {
      setTimeout(() => {
        playUnlockChime();
        setStage("active");
      }, 280);
    }
  };

  const handleBlowCandle = (idx) => {
    playUnlockChime();
    setCandlesLit((prev) => {
      const next = [...prev];
      next[idx] = false;
      return next;
    });
  };

  const handleLightStar = () => {
    playUnlockChime();
    setStarsLit((prev) => Math.min(5, prev + 1));
  };

  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    const expected = (secretQ.answer || "").trim().toLowerCase();
    const given = answerInput.trim().toLowerCase();
    if (!expected || given === expected) {
      setQuestionError("");
      playUnlockChime();
      setStage("open");
      setOverlayView("popups");
    } else {
      boxShakeRef.current = 1;
      setQuestionError("Not quite right — only the two of us know this one!");
    }
  };

  const handleSelectMcq = (opt) => {
    const expected = (secretQ.answer || "").trim().toLowerCase();
    if (!expected || opt.trim().toLowerCase() === expected) {
      setQuestionError("");
      playUnlockChime();
      setStage("open");
      setOverlayView("popups");
    } else {
      boxShakeRef.current = 1;
      setQuestionError("Not quite — try another choice!");
    }
  };

  const toggleMusic = () => {
    if (playingMusic) {
      stopAmbientMusic();
      setPlayingMusic(false);
    } else {
      startAmbientMusic();
      setPlayingMusic(true);
    }
  };

  const handleReactionSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmitReaction) return;
    setSendingReaction(true);
    try {
      await onSubmitReaction({ emoji: reactionEmoji, message: reactionMsg });
      setReactionSent(true);
      setReactionMsg("");
    } finally {
      setSendingReaction(false);
    }
  };

  const resetWorld = () => {
    setStage("intro");
    setKnocks(0);
    setCandlesLit([true, true, true]);
    setStarsLit(0);
    setSealBroken(false);
    setVinylSpinning(false);
    setTrackIndex(0);
    setAnswerInput("");
    setQuestionError("");
    setOverlayView("popups");
  };

  const activePopup = popDeck[popupCursor % Math.max(1, popDeck.length)];
  const candlesRemaining = candlesLit.filter(Boolean).length;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-[#1E293B] bg-[#0B1220] text-white shadow-2xl ${
        compact ? "h-[600px]" : "min-h-[650px]"
      }`}
    >
      {/* Rich Three.js 3D World Backdrop */}
      <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      {/* Top Crisp Header */}
      <div className="relative z-20 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/45 to-transparent px-5 py-3.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
            Interactive 3D · {gift?.occasion}
          </span>
          <p className="text-sm font-semibold">For {recipientName}</p>
        </div>

        <div className="flex items-center gap-2">
          {stage !== "intro" && (
            <button
              type="button"
              onClick={resetWorld}
              className="rounded-full border border-white/20 bg-black/55 p-1.5 text-white/90 backdrop-blur-xs hover:bg-black/80"
              title="Start from beginning"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          {gift?.musicEnabled !== false && (
            <button
              type="button"
              onClick={toggleMusic}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-black/80"
            >
              {playingMusic ? (
                <Pause className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Play className="h-3.5 w-3.5 text-amber-300" />
              )}
              <Music className="h-3 w-3 opacity-85" />
              <span>{playingMusic ? "Playing" : "Sound"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Crisp Interactive Foreground */}
      <div className="relative z-10 flex flex-1 flex-col justify-end p-5">
        {/* ==================== STAGE: INTRO (UNIQUE PER WORLD) ==================== */}
        {stage === "intro" && worldMode === "apology" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-white/15 bg-black/75 p-4 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
              Rainy Porch · From {senderName}
            </p>
            <p className="mt-1 font-serif text-xl italic text-white">
              Knock twice to step inside
            </p>
            <button
              type="button"
              onClick={handleKnock}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-[#0B1220] shadow-lg transition hover:bg-amber-300 active:scale-95"
            >
              <span>✊ Knock on Door ({knocks}/2)</span>
            </button>
          </div>
        )}

        {stage === "intro" && worldMode === "birthday" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-white/15 bg-black/75 p-5 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
              Make a wish · {recipientName}
            </p>
            <h2 className="mt-1 font-serif text-2xl italic text-white">
              Tap all 3 candles to blow them out
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {candlesLit.map((lit, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={!lit}
                  onClick={() => handleBlowCandle(idx)}
                  className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 text-xs font-medium transition ${
                    lit
                      ? "border-amber-300/60 bg-amber-400/20 text-amber-100 hover:bg-amber-400/35"
                      : "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                  }`}
                >
                  <Flame className={`h-4 w-4 ${lit ? "text-amber-300" : "opacity-40"}`} />
                  <span>{lit ? `Wish ${idx + 1}` : "Wished ✓"}</span>
                </button>
              ))}
            </div>
            {candlesRemaining === 0 && (
              <button
                type="button"
                onClick={proceedToLock}
                className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
              >
                <Gift className="h-4 w-4" />
                <span>Open your Birthday Box</span>
              </button>
            )}
          </div>
        )}

        {stage === "intro" && worldMode === "anniversary" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-rose-300/30 bg-black/75 p-5 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-rose-300">
              Our Constellation · {starsLit}/5 Stars Lit
            </p>
            <h2 className="mt-1 font-serif text-2xl italic text-white">
              Tap to connect our 5 stars
            </h2>
            <p className="mt-1 text-xs text-white/75">
              Watch our 3D heart constellation form in the night sky above.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  className={`h-5 w-5 transition ${
                    idx < starsLit ? "fill-amber-300 text-amber-300 scale-110" : "text-white/30"
                  }`}
                />
              ))}
            </div>
            {starsLit < 5 ? (
              <button
                type="button"
                onClick={handleLightStar}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 py-3 text-xs font-semibold text-white hover:bg-rose-400 active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                <span>Light Star {starsLit + 1} of 5</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={proceedToLock}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-3 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
              >
                <Lock className="h-4 w-4" />
                <span>Constellation Complete · Unlock Vault</span>
              </button>
            )}
          </div>
        )}

        {stage === "intro" && worldMode === "midnight" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-violet-300/35 bg-black/75 p-5 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
              3D Time Capsule · For {recipientName}
            </p>
            <h2 className="mt-1 font-serif text-2xl italic text-white">
              {sealBroken ? "Wax seal broken ✨" : "A sealed capsule across the miles"}
            </h2>
            <p className="mt-1 text-xs text-white/75">{headlineText}</p>
            {!sealBroken ? (
              <button
                type="button"
                onClick={() => {
                  playUnlockChime();
                  setSealBroken(true);
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-600 py-3 text-xs font-semibold text-white shadow-lg hover:bg-rose-500 active:scale-95"
              >
                <span>🕯️ Break the Red Wax Seal</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={proceedToLock}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-3 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
              >
                <Lock className="h-4 w-4" />
                <span>Open Capsule Lock</span>
              </button>
            )}
          </div>
        )}

        {stage === "intro" && worldMode === "train" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-amber-300/40 bg-black/80 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5" /> Coach 07 · Night Express
              </span>
              <span>Seat 01</span>
            </div>
            <p className="mt-3 font-serif text-xl italic text-white">
              One-way ticket to {recipientName}
            </p>
            <p className="mt-1 text-xs text-white/75">{headlineText}</p>
            <button
              type="button"
              onClick={() => {
                playUnlockChime();
                setStage("active");
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-3 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
            >
              <span>🚆 Step Aboard the Night Train</span>
            </button>
          </div>
        )}

        {stage === "intro" && worldMode === "vinyl" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-orange-300/35 bg-black/80 p-5 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-orange-300">
              On Air · For {recipientName}
            </p>
            <h2 className="mt-1 font-serif text-2xl italic text-white">
              Our Late-Night Vinyl Record
            </h2>
            <p className="mt-1 text-xs text-white/75">{gift?.songTitle || "Side A: Us"}</p>
            <button
              type="button"
              onClick={() => {
                playUnlockChime();
                setVinylSpinning(true);
                if (!playingMusic) {
                  startAmbientMusic();
                  setPlayingMusic(true);
                }
                setStage("active");
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-400 py-3 text-xs font-semibold text-[#0B1220] hover:bg-orange-300"
            >
              <Disc3 className="h-4 w-4" />
              <span>Drop the Needle &amp; Spin 🎵</span>
            </button>
          </div>
        )}

        {/* ==================== STAGE: ACTIVE (MID-JOURNEY BEFORE BOX) ==================== */}
        {stage === "active" && (
          <div className="mx-auto mb-2 w-full max-w-sm rounded-3xl border border-white/20 bg-black/80 p-5 text-center shadow-2xl backdrop-blur-md">
            {worldMode === "vinyl" ? (
              <>
                <span className="font-mono text-[10px] uppercase tracking-wider text-orange-300">
                  Now Spinning · Track {trackIndex + 1} of 3
                </span>
                <p className="mt-2 font-serif text-lg italic text-white">
                  “{popupWords[trackIndex % popupWords.length]}”
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTrackIndex((i) => (i + 1) % 3)}
                    className="flex-1 rounded-full border border-white/20 bg-white/10 py-2.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    Next track ♪
                  </button>
                  <button
                    type="button"
                    onClick={proceedToLock}
                    className="flex-1 rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
                  >
                    🔒 Hidden Track
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  {worldMode === "train" ? "Looking out the midnight window ✨" : "You’re inside ✨"}
                </span>
                <p className="mt-1.5 font-serif text-xl italic text-white">{headlineText}</p>
                <p className="mt-1 text-xs text-white/75">
                  {worldMode === "train"
                    ? "Your keepsake suitcase is locked on the seat."
                    : "Tap below to answer one personal question & open the box."}
                </p>
                <button
                  type="button"
                  onClick={proceedToLock}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-semibold text-[#064E4B] shadow-lg transition hover:bg-amber-100"
                >
                  <Gift className="h-4 w-4 text-[#D98A16]" />
                  <span>
                    {worldMode === "train"
                      ? "Unlock Keepsake Suitcase"
                      : "Answer Secret Question & Open Box"}
                  </span>
                </button>
              </>
            )}
          </div>
        )}

        {/* ==================== STAGE: SECRET PERSONAL QUESTION ==================== */}
        {stage === "question" && (
          <div className="mx-auto my-auto w-full max-w-sm rounded-3xl border border-amber-300/45 bg-black/85 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <Lock className="h-3.5 w-3.5" />
                <span>Only the two of us know</span>
              </div>
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="font-mono text-[10px] text-white/60 hover:text-white"
              >
                Back
              </button>
            </div>
            <p className="mt-2.5 text-sm font-semibold leading-snug text-white">
              {secretQ.prompt}
            </p>

            {secretQ.type === "mcq" && secretQ.options?.length > 0 ? (
              <div className="mt-4 space-y-2">
                {secretQ.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectMcq(opt)}
                    className="w-full rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-left text-xs font-medium text-white transition hover:border-amber-300 hover:bg-amber-400/20"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleUnlockSubmit} className="mt-4 space-y-2.5">
                <input
                  type="text"
                  required
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Type your secret answer..."
                  className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-3 text-xs text-white placeholder:text-white/50 focus:border-amber-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-amber-400 py-3 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
                >
                  Unlock Surprise
                </button>
              </form>
            )}

            {questionError && (
              <p className="mt-2.5 text-xs font-medium text-rose-300">{questionError}</p>
            )}
          </div>
        )}

        {/* ==================== STAGE: OPENED — CRYSTAL CLEAR POPUPS & VIEWS ==================== */}
        {stage === "open" && (
          <>
            {/* Mode 1: Clean Continuous Pop-up Card (100% Crisp & Readable!) */}
            {overlayView === "popups" && activePopup && (
              <div className="my-auto flex flex-col items-center justify-center py-2">
                <div
                  key={activePopup.id}
                  className="animate-box-popup w-full max-w-xs"
                  style={{ animation: "none" }}
                >
                  {activePopup.kind === "photo" ? (
                    <div className="mx-auto overflow-hidden rounded-2xl border-2 border-white/80 bg-white p-2.5 pb-3 text-[#0B2524] shadow-2xl">
                      <img
                        src={activePopup.url}
                        alt={activePopup.caption}
                        className="h-52 w-full rounded-xl object-cover"
                      />
                      <p className="mt-2 text-center font-serif text-sm italic text-[#064E4B]">
                        {activePopup.caption}
                      </p>
                    </div>
                  ) : (
                    <div className="mx-auto rounded-3xl border border-amber-300/60 bg-black/85 px-6 py-7 text-center shadow-2xl backdrop-blur-md">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                        From {senderName} · {popupCursor + 1} / {popDeck.length}
                      </span>
                      <p className="mt-2.5 font-serif text-2xl italic leading-snug text-white">
                        {activePopup.text}
                      </p>
                    </div>
                  )}
                </div>

                {/* Next / Pause controls right under card */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStreamPaused((p) => !p)}
                    className="rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] text-white/85 backdrop-blur-xs hover:bg-black/80"
                  >
                    {streamPaused ? "Resume pop-ups" : "Pause"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPopupCursor((c) => (c + 1) % popDeck.length)}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-1 text-[11px] font-semibold text-[#0B1220] hover:bg-amber-300"
                  >
                    <span>Next note</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Mode 2: Readable Full Grid of All Pop-ups & Photos */}
            {overlayView === "all" && (
              <div className="my-auto max-h-[380px] overflow-y-auto rounded-3xl border border-white/20 bg-black/80 p-4 backdrop-blur-md">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  Everything inside ({popDeck.length} items)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {popDeck.map((item) =>
                    item.kind === "photo" ? (
                      <div key={item.id} className="rounded-xl bg-white p-1.5 pb-2 text-[#0B2524]">
                        <img
                          src={item.url}
                          alt={item.caption}
                          className="h-28 w-full rounded-lg object-cover"
                        />
                        <p className="mt-1 px-1 text-center font-serif text-xs italic">
                          {item.caption}
                        </p>
                      </div>
                    ) : (
                      <div
                        key={item.id}
                        className="flex items-center justify-center rounded-xl border border-amber-300/35 bg-white/10 p-3 text-center"
                      >
                        <p className="font-serif text-sm italic text-amber-100">{item.text}</p>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* Mode 3: Full Letter */}
            {overlayView === "letter" && (
              <div className="mx-auto my-auto max-h-[380px] w-full max-w-sm overflow-y-auto rounded-3xl border border-white/20 bg-black/85 p-5 shadow-2xl backdrop-blur-md">
                <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  From {senderName}
                </span>
                <h3 className="mt-1 font-serif text-2xl italic text-white">
                  Dear {recipientName},
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/90">
                  {gift?.letterBody}
                </p>
              </div>
            )}

            {/* Mode 4: Reply / Reaction */}
            {overlayView === "react" && (
              <div className="mx-auto my-auto w-full max-w-sm rounded-3xl border border-white/20 bg-black/85 p-5 shadow-2xl backdrop-blur-md">
                {allowReaction ? (
                  reactionSent ? (
                    <p className="text-center text-sm text-emerald-300">
                      Your reaction was sent to {senderName}! 💖
                    </p>
                  ) : (
                    <form onSubmit={handleReactionSubmit} className="space-y-3">
                      <p className="text-xs font-semibold text-white">
                        {worldMode === "apology"
                          ? `Reply / accept truce with ${senderName}`
                          : `Send a reaction back to ${senderName}`}
                      </p>
                      <div className="flex gap-2">
                        {(worldMode === "apology"
                          ? ["🕊️", "🥺", "❤️", "🫂", "✨"]
                          : ["❤️", "😭", "🥺", "✨", "🙌"]
                        ).map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setReactionEmoji(emoji)}
                            className={`rounded-xl px-2.5 py-1.5 text-lg ${
                              reactionEmoji === emoji
                                ? "bg-amber-400/30 ring-2 ring-amber-300"
                                : "bg-white/10"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={reactionMsg}
                        onChange={(e) => setReactionMsg(e.target.value)}
                        placeholder="Write a quick reply..."
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/50 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={sendingReaction}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#0B1220]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{sendingReaction ? "Sending..." : "Send reaction"}</span>
                      </button>
                    </form>
                  )
                ) : (
                  <p className="text-center text-xs text-white/80">
                    Recipients can send a live emoji &amp; reply here once published.
                  </p>
                )}
              </div>
            )}

            {/* Open Stage Clean Navigation Dock */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/75 p-2 backdrop-blur-md">
              <div className="flex flex-wrap gap-1">
                {[
                  ["popups", "Pop-ups", Sparkles],
                  ["all", "All Cards", LayoutGrid],
                  ["letter", "Letter", BookOpen],
                  ["react", "Reply", Heart],
                ].map(([key, label, IconComp]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOverlayView(key)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition ${
                      overlayView === key
                        ? "bg-amber-400 text-[#0B1220]"
                        : "text-white/85 hover:bg-white/10"
                    }`}
                  >
                    <IconComp className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {(overlayView === "popups" || overlayView === "all") && (
                <select
                  value={popupFilter}
                  onChange={(e) => setPopupFilter(e.target.value)}
                  className="rounded-lg bg-white/15 px-2 py-1 text-[11px] text-white focus:outline-none"
                  aria-label="Box popup content"
                >
                  <option value="mixed" className="text-black">Words + Photos</option>
                  <option value="words" className="text-black">Words only</option>
                  <option value="photos" className="text-black">Photos only</option>
                </select>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
