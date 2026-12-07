// Lantern Night Market — tiny synthesized sounds. No audio files: every
// cue is a few oscillators through one AudioContext, started on the first
// user gesture (browsers block audio before that).

export function createSounds() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, vol) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol || 0.12, ac.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }

  return {
    play(cue) {
      if (cue === "click") tone(660, 0, 0.09, "triangle", 0.1);
      else if (cue === "chime") {
        tone(880, 0, 0.16, "sine", 0.12);
        tone(1318, 0.09, 0.22, "sine", 0.1);
      } else if (cue === "light") {
        tone(523, 0, 0.14, "sine", 0.12);
        tone(784, 0.1, 0.18, "sine", 0.12);
        tone(1046, 0.2, 0.28, "sine", 0.1);
      } else if (cue === "wrong") tone(196, 0, 0.25, "sawtooth", 0.06);
      else if (cue === "win") {
        [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.12));
      }
    },
  };
}
