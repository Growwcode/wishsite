// Supports custom <=30s uploaded song URL or gentle built-in WebAudio music box.
let audioCtx = null;
let loopTimer = null;
let customAudioEl = null;

const MELODY_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 659.25, 523.25];

function playTone(freq, duration = 0.45) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const now = audioCtx.currentTime;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.06, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function startAmbientMusic(customSongUrl = "") {
  stopAmbientMusic();

  if (customSongUrl) {
    try {
      customAudioEl = new Audio(customSongUrl);
      customAudioEl.loop = true;
      customAudioEl.volume = 0.72;
      customAudioEl.play().catch(() => {
        // Browser may require user gesture if triggered automatically
      });
      return true;
    } catch {
      customAudioEl = null;
    }
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  audioCtx = new AudioContextClass();
  let step = 0;
  playTone(MELODY_NOTES[0]);
  loopTimer = setInterval(() => {
    step = (step + 1) % MELODY_NOTES.length;
    playTone(MELODY_NOTES[step]);
  }, 620);
  return true;
}

export function stopAmbientMusic() {
  if (customAudioEl) {
    customAudioEl.pause();
    customAudioEl.currentTime = 0;
    customAudioEl = null;
  }
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
}

export function playKnockSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
    setTimeout(() => ctx.close().catch(() => {}), 250);
  } catch {
    // Ignore audio errors
  }
}

export function playUnlockChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    });
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // Ignore audio errors
  }
}
