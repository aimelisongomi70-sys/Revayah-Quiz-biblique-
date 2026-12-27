class RevayahAudioEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicLoopTimer: number | null = null;
  private melodyStep = 0;
  private isMusicPlaying = false;
  private soundEnabled = true;
  private musicEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    if (!this.soundEnabled && !this.musicEnabled) return;
    this.ensureContext();
    if (this.musicEnabled && !this.isMusicPlaying) {
      this.startAmbientMusic();
    }
  }

  public configure(soundEnabled: boolean, musicEnabled: boolean) {
    this.soundEnabled = soundEnabled;
    this.musicEnabled = musicEnabled;
    if (musicEnabled) {
      this.startAmbientMusic();
    } else {
      this.stopAmbientMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(520, 0.06, 'sine', 0.03);
  }

  public playTick(urgent = false) {
    this.playTone(urgent ? 880 : 660, 0.045, 'triangle', urgent ? 0.045 : 0.028);
  }

  public playTimeUp() {
    this.playTone(392.0, 0.2, 'triangle', 0.075, 0); // G4
    this.playTone(293.66, 0.24, 'triangle', 0.07, 0.14); // D4
    this.playTone(220.0, 0.36, 'sine', 0.065, 0.28); // A3
  }

  public playCorrect() {
    this.playTone(523.25, 0.22, 'triangle', 0.08, 0); // C5
    this.playTone(659.25, 0.26, 'triangle', 0.08, 0.07); // E5
    this.playTone(783.99, 0.36, 'sine', 0.09, 0.14); // G5
  }

  public playWrong() {
    this.playTone(261.63, 0.2, 'sine', 0.07, 0); // C4
    this.playTone(220.0, 0.28, 'sine', 0.06, 0.1); // A3
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.38, 'triangle', 0.08, idx * 0.09);
    });
  }

  public playBadge() {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.42, 'sine', 0.08, idx * 0.08);
    });
  }

  private playMusicNote(freq: number, duration: number, volume: number, type: OscillatorType) {
    const ctx = this.ctx;
    const master = this.musicMasterGain;
    if (!ctx || !master || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    noteGain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public startAmbientMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, ctx.currentTime);

    master.connect(filter);
    filter.connect(ctx.destination);

    this.musicMasterGain = master;
    this.isMusicPlaying = true;
    this.melodyStep = 0;

    // Gentle contemplative harp/piano-like progression: D - Bm - G - A
    const chords = [
      {bass: 146.83, arpeggio: [293.66, 369.99, 440.0, 587.33]}, // D major
      {bass: 123.47, arpeggio: [246.94, 293.66, 369.99, 493.88]}, // B minor
      {bass: 98.0, arpeggio: [196.0, 293.66, 392.0, 493.88]}, // G major
      {bass: 110.0, arpeggio: [220.0, 329.63, 440.0, 554.37]}, // A major
    ];

    const triggerStep = () => {
      if (!this.musicEnabled || !this.isMusicPlaying) return;
      const bar = Math.floor(this.melodyStep / 4) % chords.length;
      const beat = this.melodyStep % 4;
      const chord = chords[bar];

      if (beat === 0) {
        this.playMusicNote(chord.bass, 2.9, 0.032, 'sine');
      }
      const noteFreq = chord.arpeggio[beat];
      this.playMusicNote(noteFreq, 1.55, 0.026, 'triangle');

      if (beat === 2) {
        // Soft sparkle fifth overtone on beat 3
        this.playMusicNote(chord.arpeggio[3], 1.2, 0.012, 'sine');
      }

      this.melodyStep += 1;
    };

    triggerStep();
    this.musicLoopTimer = window.setInterval(triggerStep, 760);
  }

  public stopAmbientMusic() {
    if (!this.isMusicPlaying) return;
    if (this.musicLoopTimer !== null) {
      window.clearInterval(this.musicLoopTimer);
      this.musicLoopTimer = null;
    }

    const ctx = this.ctx;
    const master = this.musicMasterGain;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      window.setTimeout(() => {
        try {
          master.disconnect();
        } catch {
          // ignore
        }
      }, 420);
    }

    this.musicMasterGain = null;
    this.isMusicPlaying = false;
  }
}

export const audioEngine = new RevayahAudioEngine();
