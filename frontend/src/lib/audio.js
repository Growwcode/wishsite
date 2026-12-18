// Gentle WebAudio music-box synthesizer so "Our song, on cue" works out-of-the-box without external MP3s.
let audioCtx = null;
let loopTimer = null;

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

export function startAmbientMusic() {
  stopAmbientMusic();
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
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
}
