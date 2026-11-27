// All sound is synthesised live with WebAudio: no audio files, no network.
// A gobble, a jump whoosh, a pickup ding, a stumble thud, a caught sting and an
// escape fanfare, over a simple banjo-ish autumn folk loop.

export function createAudio() {
  let context = null;
  let musicTimer = null;
  let muted = false;
  let musicOn = false;

  /** The AudioContext only exists after a user gesture; creating it is safe to retry. */
  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone({ frequency, endFrequency = null, duration, type = 'square', volume = 0.16, delay = 0 }) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function noise({ duration, volume = 0.2, delay = 0, lowpass = 1200 }) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(start);
  }

  /** Two quick descending gobbles, the turkey's own voice. */
  function gobble() {
    tone({ frequency: 340, endFrequency: 180, duration: 0.09, type: 'sawtooth', volume: 0.1 });
    tone({ frequency: 300, endFrequency: 150, duration: 0.11, type: 'sawtooth', volume: 0.1, delay: 0.1 });
  }

  function jump() {
    noise({ duration: 0.16, volume: 0.12, lowpass: 2400 });
  }

  function land() {
    noise({ duration: 0.08, volume: 0.08, lowpass: 500 });
  }

  function pickup() {
    tone({ frequency: 880, duration: 0.09, type: 'triangle', volume: 0.16 });
    tone({ frequency: 1318, duration: 0.14, type: 'triangle', volume: 0.16, delay: 0.07 });
  }

  function feather() {
    [660, 880, 1100, 1320].forEach((frequency, i) => {
      tone({ frequency, duration: 0.12, type: 'triangle', volume: 0.14, delay: i * 0.06 });
    });
  }

  function stumble() {
    noise({ duration: 0.22, volume: 0.25, lowpass: 700 });
    tone({ frequency: 140, endFrequency: 70, duration: 0.25, type: 'sawtooth', volume: 0.18 });
  }

  function caught() {
    [392, 370, 349, 311].forEach((frequency, i) => {
      tone({ frequency, duration: 0.28, type: 'sawtooth', volume: 0.14, delay: i * 0.22 });
    });
    noise({ duration: 0.5, volume: 0.15, lowpass: 400, delay: 0.1 });
  }

  function escaped() {
    [523, 659, 784, 1047, 1319].forEach((frequency, i) => {
      tone({ frequency, duration: 0.22, type: 'triangle', volume: 0.16, delay: i * 0.09 });
    });
  }

  function click() {
    tone({ frequency: 700, duration: 0.05, type: 'square', volume: 0.08 });
  }

  // A slow autumn folk loop: a plucked melody over a root-fifth bass.
  const MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 523, 440, 392, 0];
  const BASS = [131, 131, 196, 196, 131, 131, 165, 165, 131, 131, 196, 196, 165, 165, 131, 131];
  let beat = 0;

  function playBeat() {
    if (muted || !musicOn) return;
    const note = MELODY[beat % MELODY.length];
    const bass = BASS[beat % BASS.length];
    if (note) tone({ frequency: note, duration: 0.22, type: 'triangle', volume: 0.07 });
    if (beat % 2 === 0) tone({ frequency: bass, duration: 0.3, type: 'sine', volume: 0.09 });
    beat += 1;
  }

  function startMusic() {
    ensure();
    if (musicOn || !context) return;
    musicOn = true;
    beat = 0;
    musicTimer = window.setInterval(playBeat, 240);
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock: ensure,
    gobble,
    jump,
    land,
    pickup,
    feather,
    stumble,
    caught,
    escaped,
    click,
    startMusic,
    stopMusic,
    toggleMute,
    isMuted: () => muted,
  };
}
