export type SfxName =
  | 'slash1'
  | 'slash2'
  | 'slash3'
  | 'hit'
  | 'shieldClang'
  | 'deflect'
  | 'dash'
  | 'shuriken'
  | 'jump'
  | 'doubleJump'
  | 'wallJump'
  | 'hurt'
  | 'death'
  | 'revive'
  | 'lantern'
  | 'pickup'
  | 'shard'
  | 'chest'
  | 'upgrade'
  | 'telegraphYellow'
  | 'telegraphRed'
  | 'bossPhase'
  | 'victory'
  | 'plankCrack';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private noiseBurst(
    ctx: AudioContext,
    duration: number,
    filterFreq: number,
    gainPeak: number,
    type: BiquadFilterType = 'bandpass'
  ) {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  private tone(
    ctx: AudioContext,
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number,
    wave: OscillatorType = 'triangle',
    delay = 0
  ) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  play(name: SfxName) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (name) {
      case 'slash1':
        this.noiseBurst(ctx, 0.11, 2100, 0.16, 'bandpass');
        this.tone(ctx, 560, 180, 0.09, 0.08, 'sawtooth');
        break;
      case 'slash2':
        this.noiseBurst(ctx, 0.12, 2600, 0.17, 'bandpass');
        this.tone(ctx, 680, 210, 0.09, 0.08, 'sawtooth');
        break;
      case 'slash3':
        this.noiseBurst(ctx, 0.17, 1700, 0.22, 'bandpass');
        this.tone(ctx, 840, 140, 0.15, 0.12, 'sawtooth');
        break;
      case 'hit':
        this.noiseBurst(ctx, 0.08, 700, 0.2, 'lowpass');
        this.tone(ctx, 180, 65, 0.1, 0.16, 'square');
        break;
      case 'shieldClang':
        this.tone(ctx, 420, 290, 0.16, 0.14, 'square');
        this.tone(ctx, 980, 820, 0.18, 0.08, 'triangle');
        break;
      case 'deflect':
        // Crisp resonant katana parry chime
        this.tone(ctx, 1520, 2380, 0.08, 0.14, 'sine');
        this.tone(ctx, 2140, 1980, 0.34, 0.13, 'triangle');
        this.tone(ctx, 3220, 3100, 0.26, 0.07, 'sine', 0.02);
        break;
      case 'dash':
        this.noiseBurst(ctx, 0.18, 1200, 0.2, 'highpass');
        this.tone(ctx, 340, 120, 0.16, 0.09, 'sine');
        break;
      case 'shuriken':
        this.tone(ctx, 1180, 620, 0.09, 0.09, 'triangle');
        this.noiseBurst(ctx, 0.06, 3800, 0.09, 'highpass');
        break;
      case 'jump':
        this.tone(ctx, 220, 420, 0.1, 0.08, 'sine');
        break;
      case 'doubleJump':
        this.tone(ctx, 340, 680, 0.12, 0.09, 'triangle');
        break;
      case 'wallJump':
        this.tone(ctx, 280, 560, 0.1, 0.09, 'triangle');
        this.noiseBurst(ctx, 0.05, 1600, 0.08, 'bandpass');
        break;
      case 'hurt':
        this.tone(ctx, 190, 70, 0.18, 0.18, 'sawtooth');
        this.noiseBurst(ctx, 0.14, 500, 0.18, 'lowpass');
        break;
      case 'death':
        this.noiseBurst(ctx, 0.36, 900, 0.22, 'bandpass');
        this.tone(ctx, 240, 52, 0.36, 0.15, 'sawtooth');
        break;
      case 'revive':
        this.tone(ctx, 310, 620, 0.28, 0.11, 'sine');
        this.tone(ctx, 465, 930, 0.24, 0.08, 'triangle', 0.06);
        break;
      case 'lantern':
        this.tone(ctx, 220, 440, 0.45, 0.12, 'sine');
        this.tone(ctx, 330, 660, 0.5, 0.09, 'triangle', 0.08);
        this.tone(ctx, 554, 880, 0.42, 0.06, 'sine', 0.14);
        break;
      case 'pickup':
        this.tone(ctx, 660, 990, 0.12, 0.08, 'sine');
        break;
      case 'shard':
        this.tone(ctx, 523, 784, 0.22, 0.12, 'triangle');
        this.tone(ctx, 784, 1175, 0.36, 0.12, 'sine', 0.1);
        break;
      case 'chest':
        this.tone(ctx, 440, 554, 0.16, 0.11, 'triangle');
        this.tone(ctx, 554, 659, 0.18, 0.11, 'triangle', 0.1);
        this.tone(ctx, 659, 880, 0.34, 0.12, 'sine', 0.2);
        break;
      case 'upgrade':
        this.tone(ctx, 480, 720, 0.16, 0.1, 'triangle');
        this.tone(ctx, 720, 1080, 0.24, 0.1, 'sine', 0.07);
        break;
      case 'telegraphYellow':
        this.tone(ctx, 920, 1320, 0.1, 0.06, 'sine');
        break;
      case 'telegraphRed':
        // Unmistakable deep unblockable warning horn
        this.tone(ctx, 165, 118, 0.42, 0.18, 'sawtooth');
        this.tone(ctx, 247, 175, 0.38, 0.11, 'square', 0.04);
        break;
      case 'bossPhase':
        this.tone(ctx, 130, 55, 0.7, 0.22, 'sawtooth');
        this.noiseBurst(ctx, 0.55, 450, 0.24, 'lowpass');
        break;
      case 'victory':
        this.tone(ctx, 440, 440, 0.2, 0.12, 'triangle', 0);
        this.tone(ctx, 554, 554, 0.2, 0.12, 'triangle', 0.14);
        this.tone(ctx, 659, 659, 0.22, 0.12, 'triangle', 0.28);
        this.tone(ctx, 880, 880, 0.55, 0.14, 'sine', 0.44);
        break;
      case 'plankCrack':
        this.noiseBurst(ctx, 0.1, 1100, 0.14, 'bandpass');
        this.tone(ctx, 170, 95, 0.09, 0.09, 'square');
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
