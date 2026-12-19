import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  Heart,
  Lock,
  Mail,
  Music,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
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
  createCinematicRoomScene,
  resolveCinematicPresetKey,
  ROOM_THEME_PRESETS,
} from "../lib/threeCinematicEngine";

const DEFAULT_POPUP_WORDS = {
  birthday: [
    "Happy Birthday! 🎂",
    "Make the biggest wish ✨",
    "So proud of everything you are",
    "You light up every room",
    "Here’s to your brightest year yet 💖",
  ],
  apology: [
    "I’m really sorry 🥺",
    "You mean the world to me",
    "I choose you over my pride",
    "Please forgive me?",
    "Missing your smile",
  ],
  anniversary: [
    "Still falling for you 💖",
    "You feel like home",
    "Every ordinary day with you ✨",
    "Forever my favourite person",
    "Thank you for staying",
  ],
  longdistance: [
    "No distance can dim us 🌙",
    "Sending a 5-minute hug",
    "Counting sleeps until we meet ✨",
    "You’re never alone",
  ],
  love: [
    "My heart lives with you ❤️",
    "You are my favourite song",
    "Nobody else feels like home",
    "Always and only you ✨",
  ],
  celebration: [
    "So proud of you! ✨",
    "You deserved every win",
    "Always cheering in your corner",
    "The best is yet to come 🙌",
  ],
};

const DEFAULT_SECRET_QUESTIONS = {
  birthday: {
    enabled: true,
    type: "mcq",
    prompt: "Only the two of us know: What always makes your birthday feel complete?",
    options: ["Midnight cake & late-night wishes", "A long drive with music", "Laughing till our stomach hurts"],
    answer: "Midnight cake & late-night wishes",
    popupMode: "mixed",
  },
  apology: {
    enabled: true,
    type: "mcq",
    prompt: "Only we know: What is my promise whenever things get hard?",
    options: ["Walk away silently", "Stay and listen with my whole heart", "Wait for tomorrow"],
    answer: "Stay and listen with my whole heart",
    popupMode: "mixed",
  },
  anniversary: {
    enabled: true,
    type: "mcq",
    prompt: "Only we know: Where does time always seem to fly fastest?",
    options: ["When we talk late at night", "In traffic", "On Monday mornings"],
    answer: "When we talk late at night",
    popupMode: "mixed",
  },
  longdistance: {
    enabled: true,
    type: "mcq",
    prompt: "Only we know: What is the first thing I'm doing when we reunite?",
    options: ["Not letting go for 5 whole minutes", "Checking my phone", "Going straight home"],
    answer: "Not letting go for 5 whole minutes",
    popupMode: "mixed",
  },
  love: {
    enabled: true,
    type: "mcq",
    prompt: "Only we know: What is my favourite sound in the world?",
    options: ["Your laugh on a tired evening", "Alarm clocks", "Rain on Monday"],
    answer: "Your laugh on a tired evening",
    popupMode: "mixed",
  },
  celebration: {
    enabled: true,
    type: "mcq",
    prompt: "Only we know: Who will always be cheering the loudest for you?",
    options: ["Me, every single time", "Random strangers", "Nobody"],
    answer: "Me, every single time",
    popupMode: "mixed",
  },
};

/**
 * Flagship 11-Step Complete Cinematic 3D Room Experience:
 * 1. Realistic twilight entrance (porch, welcome mat, lanterns, door plaque)
 * 2. Knock twice (tap 3D door or prompt)
 * 3. Watch latch turn & door swing open
 * 4. Enter room through smooth cinematic camera transition
 * 5. Discover 3D decorations (neon tribute, bunting, balloons, rug, side tables)
 * 6. Interact directly with 3D framed photos, 3D cake candles, & wax-sealed envelope
 * 7. Discover the padlocked 3D gift box
 * 8. Answer a personal question (MCQ or typed answer)
 * 9. Watch padlock drop & hinged box open with confetti + golden light beam
 * 10. Experience orbiting floating 3D photos, messages & particles
 * 11. Reach meaningful final birthday reveal + full letter + live reaction
 */
export default function ThreeStoryRoom({
  gift,
  allowReaction = false,
  onSubmitReaction,
  compact = false,
  standalone = false,
  forcedStage,
}) {
  const containerRef = useRef(null);
  const presetKey = useMemo(() => resolveCinematicPresetKey(gift), [gift]);
  const preset = ROOM_THEME_PRESETS[presetKey] || ROOM_THEME_PRESETS.birthday;

  // Stages: "entrance" | "entering" | "explore" | "question" | "opening" | "celebrate" | "finale"
  const [stage, setStage] = useState("entrance");
  const [knocks, setKnocks] = useState(0);
  const [focusTarget, setFocusTarget] = useState(null); // null | "photo-0" | "photo-1" | "photo-2" | "cake" | "envelope"
  const [visitedPhotos, setVisitedPhotos] = useState([]);
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [focusedSurprise, setFocusedSurprise] = useState(0);
  const [popupFilter, setPopupFilter] = useState(
    gift?.secretQuestion?.popupMode || "mixed",
  );
  const [answerInput, setAnswerInput] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [playingMusic, setPlayingMusic] = useState(false);

  const [reactionEmoji, setReactionEmoji] = useState("❤️");
  const [reactionMsg, setReactionMsg] = useState("");
  const [reactionSent, setReactionSent] = useState(false);
  const [sendingReaction, setSendingReaction] = useState(false);

  // Refs synced with Three.js loop
  const stageRef = useRef(stage);
  const focusRef = useRef(focusTarget);
  const candlesRef = useRef(candlesLit);
  const surpriseIdxRef = useRef(focusedSurprise);
  const popupFilterRef = useRef(popupFilter);
  const knockShakeRef = useRef(0);
  const boxShakeRef = useRef(0);

  useEffect(() => {
    if (!forcedStage) return;
    if (forcedStage === "door") {
      setStage("entrance");
      setKnocks(0);
      setFocusTarget(null);
    } else if (forcedStage === "room") {
      setStage("explore");
      setFocusTarget(null);
    } else if (forcedStage === "question") {
      setStage("question");
    } else if (forcedStage === "open") {
      setStage("celebrate");
    }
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
    focusRef.current = focusTarget;
  }, [focusTarget]);
  useEffect(() => {
    candlesRef.current = candlesLit;
  }, [candlesLit]);
  useEffect(() => {
    surpriseIdxRef.current = focusedSurprise;
  }, [focusedSurprise]);
  useEffect(() => {
    popupFilterRef.current = popupFilter;
  }, [popupFilter]);

  useEffect(() => {
    return () => {
      stopAmbientMusic();
    };
  }, []);

  const recipientName = gift?.recipientName || "Maya";
  const senderName = gift?.senderName || "Aarav";
  const headlineText = gift?.headline || "Made just for your special day";

  const secretQ = useMemo(() => {
    const raw = gift?.secretQuestion;
    if (raw && raw.prompt) return raw;
    return DEFAULT_SECRET_QUESTIONS[presetKey] || DEFAULT_SECRET_QUESTIONS.birthday;
  }, [gift?.secretQuestion, presetKey]);

  const popupWords = useMemo(() => {
    if (secretQ.popupWords?.length) return secretQ.popupWords;
    return DEFAULT_POPUP_WORDS[presetKey] || DEFAULT_POPUP_WORDS.birthday;
  }, [secretQ.popupWords, presetKey]);

  const photos = useMemo(
    () =>
      gift?.photos?.length
        ? gift.photos
        : [
            {
              url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
              caption: "Lights & laughter together",
            },
            {
              url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
              caption: "One of my favourite days",
            },
            {
              url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
              caption: "Always in your corner",
            },
          ],
    [gift?.photos],
  );

  // Build ordered celebration list matching the 3D orbiting cards
  const surpriseDeck = useMemo(() => {
    const words = popupWords.map((w, i) => ({ id: `w-${i}`, kind: "word", text: w }));
    const pics = photos.map((p, i) => ({
      id: `p-${i}`,
      kind: "photo",
      url: p.url,
      caption: p.caption || "Memory",
    }));
    if (popupFilter === "words") return words.slice(0, 8);
    if (popupFilter === "photos") return pics.slice(0, 8);
    const out = [];
    const max = Math.max(words.length, pics.length);
    for (let i = 0; i < max; i += 1) {
      if (words[i]) out.push(words[i]);
      if (pics[i]) out.push(pics[i]);
    }
    return out.slice(0, 8);
  }, [popupWords, photos, popupFilter]);

  const handleKnockDoor = () => {
    if (stageRef.current !== "entrance") return;
    playKnockSound();
    knockShakeRef.current = 1;
    setKnocks((prev) => {
      const next = prev + 1;
      if (next >= 2) {
        setTimeout(() => {
          playUnlockChime();
          setStage("entering");
          setTimeout(() => {
            setStage((cur) => (cur === "entering" ? "explore" : cur));
          }, 1600);
        }, 280);
      }
      return next;
    });
  };

  const inspectPhoto = (idx) => {
    playUnlockChime();
    setStage("explore");
    setFocusTarget(`photo-${idx}`);
    setVisitedPhotos((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const blowCandle = (idx) => {
    setCandlesLit((prev) => {
      if (!prev[idx]) return prev;
      playUnlockChime();
      const next = [...prev];
      next[idx] = false;
      return next;
    });
  };

  // Mount Three.js Complete 11-Step Cinematic Engine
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 45);
    const engine = createCinematicRoomScene({
      scene,
      camera,
      presetKey,
      recipientName,
      senderName,
      photos,
      popupWords,
    });

    // Pointer Drag to Look Around + Raycaster Click on 3D Objects
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let targetYaw = 0;
    let targetPitch = 0;
    let yaw = 0;
    let pitch = 0;

    const onDown = (e) => {
      isDragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw = THREE.MathUtils.clamp(targetYaw - dx * 0.0045, -1.1, 1.1);
      targetPitch = THREE.MathUtils.clamp(targetPitch - dy * 0.003, -0.35, 0.35);
    };

    const onUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDist > 8) return; // Dragged to look around, not a click!

      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(scene.children, true);
      const hit = hits.find((hObj) => hObj.object?.userData?.interact)?.object;
      const cur = stageRef.current;

      if (cur === "entrance") {
        handleKnockDoor();
        return;
      }

      if (!hit) return;
      const action = hit.userData.interact;

      if (cur === "explore") {
        if (action === "photo") {
          inspectPhoto(hit.userData.photoIndex);
        } else if (action === "cake") {
          playUnlockChime();
          setFocusTarget("cake");
        } else if (action === "candle") {
          setFocusTarget("cake");
          blowCandle(hit.userData.candleIndex);
        } else if (action === "envelope") {
          playUnlockChime();
          setFocusTarget("envelope");
        } else if (action === "giftbox") {
          playUnlockChime();
          setFocusTarget(null);
          setStage("question");
        }
      } else if (cur === "celebrate" && action === "surprise") {
        setFocusedSurprise(hit.userData.visibleIndex ?? hit.userData.surpriseIndex);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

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

      if (knockShakeRef.current > 0) knockShakeRef.current = Math.max(0, knockShakeRef.current - dt * 5);
      if (boxShakeRef.current > 0) boxShakeRef.current = Math.max(0, boxShakeRef.current - dt * 4);
      yaw += (targetYaw - yaw) * 0.08;
      pitch += (targetPitch - pitch) * 0.08;

      engine.update(t, dt, {
        stage: stageRef.current,
        focusTarget: focusRef.current,
        candlesLit: candlesRef.current,
        focusedSurprise: surpriseIdxRef.current,
        popupFilter: popupFilterRef.current,
        knockShake: knockShakeRef.current,
        boxShake: boxShakeRef.current,
        yaw,
        pitch,
      });

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      engine.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [presetKey, recipientName, senderName, photos, popupWords]);

  // Unlock gift box after secret question
  const openBoxSequence = () => {
    setQuestionError("");
    playUnlockChime();
    setStage("opening");
    setFocusedSurprise(0);
    setTimeout(() => {
      setStage((cur) => (cur === "opening" ? "celebrate" : cur));
    }, 1100);
  };

  const handleAnswerSubmit = (e) => {
    e.preventDefault();
    const expected = (secretQ.answer || "").trim().toLowerCase();
    const given = answerInput.trim().toLowerCase();
    if (!expected || given === expected) {
      openBoxSequence();
    } else {
      boxShakeRef.current = 1;
      setQuestionError("That’s not quite it — only the two of us know this one!");
    }
  };

  const handleSelectMcq = (opt) => {
    const expected = (secretQ.answer || "").trim().toLowerCase();
    if (!expected || opt.trim().toLowerCase() === expected) {
      openBoxSequence();
    } else {
      boxShakeRef.current = 1;
      setQuestionError("Not quite — try another memory!");
    }
  };

  const toggleMusic = () => {
    if (playingMusic) {
      stopAmbientMusic();
      setPlayingMusic(false);
    } else {
      startAmbientMusic(gift?.songUrl);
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

  const resetAll = () => {
    setStage("entrance");
    setKnocks(0);
    setFocusTarget(null);
    setVisitedPhotos([]);
    setCandlesLit([true, true, true]);
    setFocusedSurprise(0);
    setAnswerInput("");
    setQuestionError("");
  };

  const currentSurprise =
    surpriseDeck[focusedSurprise % Math.max(1, surpriseDeck.length)];
  const inspectedPhotoIdx = focusTarget?.startsWith("photo-")
    ? Number(focusTarget.split("-")[1])
    : -1;
  const inspectedPhoto = inspectedPhotoIdx >= 0 ? photos[inspectedPhotoIdx] : null;
  const candlesRemaining = candlesLit.filter(Boolean).length;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#081016] text-white ${
        standalone
          ? "min-h-[100dvh] w-full rounded-none border-0 pb-[env(safe-area-inset-bottom)]"
          : compact
            ? "h-[540px] rounded-[1.75rem] border border-[#1E293B] shadow-2xl sm:h-[600px] sm:rounded-[2rem]"
            : "min-h-[580px] rounded-[1.75rem] border border-[#1E293B] shadow-2xl sm:min-h-[650px] sm:rounded-[2rem]"
      }`}
    >
      {/* Full Interactive Three.js 3D Stage */}
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Glass Header */}
      <div className="relative z-20 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-3.5 py-3 sm:px-5 sm:py-3.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
            {gift?.occasion || "Special Day"} · 3D Room
          </span>
          <p className="text-sm font-semibold">For {recipientName}</p>
        </div>

        <div className="flex items-center gap-2">
          {stage !== "entrance" && (
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full border border-white/20 bg-black/55 p-1.5 text-white/90 backdrop-blur-xs hover:bg-black/80"
              title="Replay from outside entrance"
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
              <span className="max-w-[90px] truncate">
                {playingMusic ? "Playing" : gift?.songTitle || "Music"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Foreground HUD Layer (pointer-events-none so 3D Drag & Raycaster Clicks work everywhere) */}
      <div className="pointer-events-none relative z-10 flex flex-1 flex-col justify-end p-3.5 sm:p-5">
        {/* STEPS 1–2: TWILIGHT ENTRANCE & KNOCK TWICE */}
        {stage === "entrance" && (
          <div className="pointer-events-auto mx-auto mb-1 w-full max-w-xs rounded-2xl border border-white/15 bg-black/60 p-3.5 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
              {knocks === 0 ? "Tap the 3D door twice to enter" : "Knock 1 / 2 · Tap once more"}
            </p>
            <button
              type="button"
              onClick={handleKnockDoor}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-[#0B1220] shadow-lg transition hover:bg-amber-300 active:scale-95"
            >
              <span>✊ Knock on Door ({knocks}/2)</span>
            </button>
          </div>
        )}

        {/* STEPS 3–4: DOOR SWINGING & CAMERA WALKING INSIDE */}
        {stage === "entering" && (
          <div className="mx-auto mb-4 rounded-full border border-white/20 bg-black/60 px-4 py-1.5 font-mono text-xs text-amber-200 backdrop-blur-md">
            Stepping inside {recipientName}&rsquo;s room...
          </div>
        )}

        {/* STEPS 5–7: EXPLORE DECORATIONS, INTERACT WITH 3D OBJECTS & FIND LOCKED GIFT BOX */}
        {stage === "explore" && (
          <div className="pointer-events-auto mx-auto w-full max-w-md space-y-2.5">
            {/* Object-specific inspection drawer when user clicks a 3D photo / cake / envelope */}
            {inspectedPhoto && (
              <div className="rounded-2xl border border-white/20 bg-black/75 p-3.5 text-center backdrop-blur-md">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  Memory {inspectedPhotoIdx + 1} of {photos.length}
                </p>
                <p className="mt-1 font-serif text-base italic text-white">
                  &ldquo;{inspectedPhoto.caption || "One of my favourite moments"}&rdquo;
                </p>
                <div className="mt-2.5 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusTarget(null)}
                    className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] text-white hover:bg-white/20"
                  >
                    Back to room
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      inspectPhoto((inspectedPhotoIdx + 1) % Math.min(3, photos.length))
                    }
                    className="rounded-full bg-amber-400 px-3.5 py-1 text-[11px] font-semibold text-[#0B1220]"
                  >
                    Next photo →
                  </button>
                </div>
              </div>
            )}

            {focusTarget === "cake" && (
              <div className="rounded-2xl border border-white/20 bg-black/75 p-3.5 text-center backdrop-blur-md">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  {preset.showCake
                    ? candlesRemaining === 0
                      ? "All wishes made ✨"
                      : `Tap the 3D candles to blow them out (${candlesRemaining} lit)`
                    : "A warm glow waiting for you"}
                </p>
                {preset.showCake && (
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {candlesLit.map((lit, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={!lit}
                        onClick={() => blowCandle(idx)}
                        className={`flex items-center justify-center gap-1 rounded-full border py-1.5 text-xs font-medium ${
                          lit
                            ? "border-amber-300/60 bg-amber-400/25 text-amber-100"
                            : "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                        }`}
                      >
                        <Flame className={`h-3.5 w-3.5 ${lit ? "text-amber-300" : "opacity-40"}`} />
                        <span>{lit ? `Candle ${idx + 1}` : "Blown ✓"}</span>
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setFocusTarget(null)}
                  className="mt-2.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] text-white"
                >
                  Back to room
                </button>
              </div>
            )}

            {focusTarget === "envelope" && (
              <div className="rounded-2xl border border-white/20 bg-black/75 p-3.5 text-center backdrop-blur-md">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  Sealed Note From {senderName}
                </p>
                <p className="mt-1 font-serif text-sm italic text-white">
                  &ldquo;{headlineText}&rdquo;
                </p>
                <p className="mt-1 text-[11px] text-white/70">
                  Unlock the center gift box to open all surprises &amp; my full letter!
                </p>
                <button
                  type="button"
                  onClick={() => setFocusTarget(null)}
                  className="mt-2.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] text-white"
                >
                  Back to room
                </button>
              </div>
            )}

            {/* Room Object Discovery & Locked Box Dock */}
            <div className="rounded-2xl border border-white/15 bg-black/65 p-2.5 backdrop-blur-md">
              <p className="mb-2 text-center font-mono text-[10px] text-white/75">
                Drag to look around · Tap objects in 3D or jump below
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => inspectPhoto(0)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    inspectedPhoto
                      ? "bg-amber-400 text-[#0B1220]"
                      : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Camera className="h-3 w-3" />
                  <span>Photos ({visitedPhotos.length}/{Math.min(3, photos.length)})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFocusTarget("cake")}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    focusTarget === "cake"
                      ? "bg-amber-400 text-[#0B1220]"
                      : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Flame className="h-3 w-3" />
                  <span>{preset.showCake ? `Cake (${candlesRemaining} lit)` : "Lamp"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFocusTarget("envelope")}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    focusTarget === "envelope"
                      ? "bg-amber-400 text-[#0B1220]"
                      : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Mail className="h-3 w-3" />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playUnlockChime();
                    setFocusTarget(null);
                    setStage("question");
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-semibold text-[#0B1220] shadow-md hover:bg-amber-300"
                >
                  <Gift className="h-3 w-3" />
                  <span>Open Locked Box</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: PERSONAL QUESTION TO UNLOCK PADLOCKED GIFT BOX */}
        {stage === "question" && (
          <div className="pointer-events-auto mx-auto my-auto w-full max-w-sm rounded-3xl border border-amber-300/45 bg-black/85 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <Lock className="h-3.5 w-3.5" />
                <span>Padlocked Gift Box</span>
              </div>
              <button
                type="button"
                onClick={() => setStage("explore")}
                className="font-mono text-[10px] text-white/65 hover:text-white"
              >
                Look around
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
                    className="w-full rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-left text-xs font-medium text-white transition hover:border-amber-300 hover:bg-amber-400/20"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleAnswerSubmit} className="mt-4 space-y-2.5">
                <input
                  type="text"
                  required
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Type your secret answer..."
                  className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 focus:border-amber-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
                >
                  Unlock 3D Gift Box
                </button>
              </form>
            )}

            {questionError && (
              <p className="mt-2.5 text-xs font-medium text-rose-300">{questionError}</p>
            )}
          </div>
        )}

        {/* STEP 9: WATCH BOX OPEN */}
        {stage === "opening" && (
          <div className="mx-auto mb-6 rounded-full border border-amber-300/40 bg-black/65 px-5 py-2 font-mono text-xs text-amber-200 backdrop-blur-md">
            Unlocking surprises inside... ✨
          </div>
        )}

        {/* STEP 10: FLOATING 3D PHOTOS, MESSAGES & CONFETTI CELEBRATION */}
        {stage === "celebrate" && (
          <div className="pointer-events-auto mx-auto w-full max-w-md space-y-2.5">
            {currentSurprise && (
              <div className="rounded-2xl border border-amber-300/40 bg-black/70 px-4 py-3 text-center backdrop-blur-md">
                <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  Floating Surprise {focusedSurprise + 1} / {surpriseDeck.length}
                </span>
                <p className="mt-1 font-serif text-lg italic text-white">
                  {currentSurprise.kind === "photo"
                    ? currentSurprise.caption
                    : currentSurprise.text}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/70 p-2 backdrop-blur-md">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setFocusedSurprise(
                      (i) => (i - 1 + surpriseDeck.length) % Math.max(1, surpriseDeck.length),
                    )
                  }
                  className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
                  aria-label="Previous surprise"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFocusedSurprise((i) => (i + 1) % Math.max(1, surpriseDeck.length))
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25"
                >
                  <span>Next surprise</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <select
                value={popupFilter}
                onChange={(e) => {
                  setPopupFilter(e.target.value);
                  setFocusedSurprise(0);
                }}
                className="rounded-lg bg-white/15 px-2 py-1.5 text-[11px] text-white focus:outline-none"
                aria-label="Surprise filter"
              >
                <option value="mixed" className="text-black">Words + Photos</option>
                <option value="words" className="text-black">Words only</option>
                <option value="photos" className="text-black">Photos only</option>
              </select>

              <button
                type="button"
                onClick={() => setStage("finale")}
                className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Final Reveal</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 11: MEANINGFUL FINAL BIRTHDAY REVEAL */}
        {stage === "finale" && (
          <div className="pointer-events-auto mx-auto my-auto max-h-[75dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-amber-300/45 bg-black/85 p-5 shadow-2xl backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <BookOpen className="h-3 w-3" /> Final Keepsake Reveal
              </span>
              <button
                type="button"
                onClick={() => setStage("celebrate")}
                className="font-mono text-[10px] text-white/70 hover:text-white"
              >
                Back to surprises
              </button>
            </div>

            <h2 className="mt-3 font-serif text-2xl italic text-white sm:text-3xl">
              Dear {recipientName},
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/90">
              {gift?.letterBody ||
                "Thank you for every laugh, every quiet moment, and every day you make brighter just by being in the world."}
            </p>
            <p className="mt-4 text-right font-serif text-base italic text-amber-300">
              — Forever yours, {senderName}
            </p>

            {/* Reaction Box */}
            <div className="mt-5 border-t border-white/15 pt-4">
              {allowReaction ? (
                reactionSent ? (
                  <p className="rounded-2xl bg-emerald-500/20 p-3 text-center text-xs text-emerald-200">
                    Your reaction &amp; reply were delivered to {senderName}! 💖
                  </p>
                ) : (
                  <form onSubmit={handleReactionSubmit} className="space-y-2.5">
                    <p className="text-xs font-medium text-white/90">
                      Send a live reply back to {senderName}
                    </p>
                    <div className="flex gap-2">
                      {["❤️", "😭", "🎂", "🥺", "✨"].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setReactionEmoji(emoji)}
                          className={`rounded-xl px-2.5 py-1.5 text-lg ${
                            reactionEmoji === emoji
                              ? "bg-amber-400/35 ring-2 ring-amber-300"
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
                      placeholder="Write a note back..."
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sendingReaction}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-amber-300"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{sendingReaction ? "Sending..." : "Send reaction"}</span>
                    </button>
                  </form>
                )
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 text-rose-400" />
                    Published recipients can send live replies here.
                  </span>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="shrink-0 rounded-full border border-white/25 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/10"
                  >
                    Replay
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
