const CUES = {
  move: [[220, 0, 0.036, 0.022]],
  gem: [[659.25, 0, 0.15, 0.065], [987.77, 0.075, 0.19, 0.046]],
  unlock: [[659.25, 0, 0.16, 0.054], [880, 0.08, 0.19, 0.047], [1318.51, 0.17, 0.25, 0.043]],
  locked: [[160, 0, 0.13, 0.045]],
  win: [[392, 0, 0.32, 0.055], [523.25, 0.095, 0.30, 0.052], [659.25, 0.19, 0.31, 0.048], [1046.50, 0.29, 0.48, 0.042]],
};

export function createAudio() {
  let context;
  let output;
  let muted = false;

  function activate() {
    if (muted || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function play(event) {
    if (muted || !context) return;
    for (const [frequency, delay, length, volume] of CUES[event] ?? []) {
      const start = context.currentTime + delay;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = event === 'move' ? 'sine' : 'triangle';
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + 0.009);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
      tone.connect(envelope).connect(output);
      tone.onended = () => {
        tone.disconnect();
        envelope.disconnect();
      };
      tone.start(start);
      tone.stop(start + length);
    }
  }

  function toggle() {
    muted = !muted;
    if (output) output.gain.value = muted ? 0 : 1;
    if (!muted) activate();
    return muted;
  }

  return { activate, play, toggle };
}
