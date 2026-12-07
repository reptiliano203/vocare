class SeminaryAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastStepTime = 0;

  // Sequencer music state
  private musicMode: 'none' | 'menu' | 'chase' = 'none';
  private wantsMenuMusic = false;
  private musicPlaying = false;
  private musicPaused = false;
  private musicTimerId = 0;
  private nextNoteTime = 0;
  private stepIndex = 0;
  private musicTempoBpm = 140;

  // Catchy 32-step (2-bar x 2 sections) upbeat Baroque-Arcade chase theme in A minor
  // MIDI note numbers (0 = rest)
  private static readonly MELODY_A = [
    69, 0, 72, 76, 74, 72, 71, 69, 68, 0, 71, 76, 74, 72, 71, 68,
    69, 72, 76, 81, 79, 76, 74, 72, 71, 74, 72, 71, 69, 0, 64, 0,
  ];
  private static readonly MELODY_B = [
    77, 0, 81, 79, 77, 76, 74, 72, 76, 0, 79, 77, 76, 74, 72, 71,
    74, 72, 71, 69, 68, 71, 74, 76, 81, 0, 79, 76, 69, 0, 76, 0,
  ];
  private static readonly BASS_PATTERN = [
    45, 57, 45, 57, 45, 57, 45, 57, 40, 52, 40, 52, 40, 52, 40, 52,
    45, 57, 43, 55, 41, 53, 40, 52, 40, 52, 43, 55, 45, 57, 40, 52,
  ];

  // Joyful F-major adventure menu theme (116 BPM, bright pastoral flute + harp arpeggios)
  private static readonly MENU_MELODY_A = [
    65, 0, 69, 72, 77, 0, 76, 74, 72, 0, 69, 72, 74, 0, 72, 0,
    70, 0, 74, 77, 76, 0, 74, 72, 69, 72, 74, 76, 77, 0, 72, 0,
  ];
  private static readonly MENU_MELODY_B = [
    77, 0, 81, 79, 77, 0, 74, 72, 74, 0, 77, 76, 74, 0, 72, 0,
    70, 72, 74, 77, 79, 0, 77, 76, 74, 72, 76, 74, 77, 0, 81, 0,
  ];
  private static readonly MENU_BASS_A = [
    41, 0, 48, 0, 45, 0, 48, 0, 46, 0, 53, 0, 48, 0, 55, 0,
    46, 0, 53, 0, 48, 0, 55, 0, 41, 0, 48, 0, 41, 48, 53, 0,
  ];
  private static readonly MENU_BASS_B = [
    41, 0, 48, 0, 46, 0, 53, 0, 43, 0, 50, 0, 48, 0, 55, 0,
    46, 0, 53, 0, 48, 0, 55, 0, 48, 0, 55, 0, 41, 0, 53, 0,
  ];
  private static readonly MENU_ARP = [
    65, 69, 72, 69, 65, 69, 72, 69, 67, 70, 74, 70, 67, 72, 76, 72,
    65, 70, 74, 70, 67, 72, 76, 72, 65, 69, 72, 77, 72, 69, 65, 0,
  ];

  private ensureContext(): AudioContext | null {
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
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running' && this.wantsMenuMusic && !this.muted && this.musicMode === 'menu' && !this.musicPlaying) {
      this.beginSequencer(ctx);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.musicPlaying = false;
      this.musicPaused = false;
      clearTimeout(this.musicTimerId);
    } else if (this.wantsMenuMusic && this.musicMode === 'menu') {
      this.startMenuMusic();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicTempo(speedFactor: number): void {
    if (this.musicMode !== 'chase') return;
    // Scales smoothly from 138 BPM up to 160 BPM as runner accelerates
    this.musicTempoBpm = Math.min(160, Math.max(138, 138 + speedFactor * 22));
  }

  private beginSequencer(ctx: AudioContext): void {
    this.musicPaused = false;
    this.musicPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.05;
    clearTimeout(this.musicTimerId);
    this.scheduleMusicLoop();
  }

  public startMenuMusic(): void {
    this.wantsMenuMusic = true;
    const prevMode = this.musicMode;
    this.musicMode = 'menu';
    this.musicTempoBpm = 116;
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (prevMode !== 'menu') {
      this.stepIndex = 0;
    }
    if (ctx.state === 'running') {
      if (!this.musicPlaying || prevMode !== 'menu') {
        this.beginSequencer(ctx);
      }
    } else {
      ctx.resume()
        .then(() => {
          if (this.musicMode === 'menu' && !this.muted && !this.musicPlaying) {
            this.beginSequencer(ctx);
          }
        })
        .catch(() => {});
    }
  }

  public unlockMenuMusicIfNeeded(): void {
    if (this.muted || !this.wantsMenuMusic || this.musicMode !== 'menu') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume()
        .then(() => {
          if (this.musicMode === 'menu' && !this.muted && !this.musicPlaying) {
            this.beginSequencer(ctx);
          }
        })
        .catch(() => {});
    } else if (!this.musicPlaying) {
      this.beginSequencer(ctx);
    }
  }

  public startMusic(): void {
    this.wantsMenuMusic = false;
    const prevMode = this.musicMode;
    this.musicMode = 'chase';
    this.musicTempoBpm = 140;
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (prevMode !== 'chase' || !this.musicPlaying) {
      this.stepIndex = 0;
      this.beginSequencer(ctx);
    } else {
      this.musicPaused = false;
    }
  }

  public pauseMusic(): void {
    this.musicPaused = true;
    clearTimeout(this.musicTimerId);
  }

  public resumeMusic(): void {
    if (this.muted || !this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicPaused = false;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.scheduleMusicLoop();
  }

  public stopMusic(): void {
    this.wantsMenuMusic = false;
    this.musicMode = 'none';
    this.musicPlaying = false;
    this.musicPaused = false;
    clearTimeout(this.musicTimerId);
  }

  private scheduleMusicLoop = (): void => {
    if (!this.musicPlaying || this.musicPaused || this.muted || !this.ctx || this.musicMode === 'none') return;

    const lookAhead = 0.14;
    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      if (this.musicMode === 'menu') {
        this.triggerMenuStep(this.stepIndex, this.nextNoteTime);
      } else {
        this.triggerMusicStep(this.stepIndex, this.nextNoteTime);
      }
      const sixteenthDuration = 60 / this.musicTempoBpm / 4;
      this.nextNoteTime += sixteenthDuration;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }

    this.musicTimerId = window.setTimeout(this.scheduleMusicLoop, 35);
  };

  private triggerMenuStep(step: number, time: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const subStep = step % 32;
    const isSectionB = step >= 32;
    const melodyArr = isSectionB ? SeminaryAudio.MENU_MELODY_B : SeminaryAudio.MENU_MELODY_A;
    const bassArr = isSectionB ? SeminaryAudio.MENU_BASS_B : SeminaryAudio.MENU_BASS_A;

    // 1. Cheerful flute/ocarina adventure lead melody (8th-note grid)
    if (subStep % 2 === 0) {
      const midi = melodyArr[subStep];
      if (midi > 0) {
        const freq = this.midiToFreq(midi);
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, time);

        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.048, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + 0.25);
        osc2.stop(time + 0.25);
      }
    }

    // 2. Plucky harp / lute arpeggio accompaniment
    const arpMidi = SeminaryAudio.MENU_ARP[subStep];
    if (arpMidi > 0) {
      const freq = this.midiToFreq(arpMidi);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.024, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.15);
    }

    // 3. Warm bouncy bass
    if (subStep % 2 === 0) {
      const bassMidi = bassArr[subStep];
      if (bassMidi > 0) {
        const freq = this.midiToFreq(bassMidi);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.055, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.23);
      }
    }

    // 4. Soft acoustic adventure drum & tambourine pulse
    if (subStep % 8 === 0 || subStep === 12 || subStep === 28) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.08);
      gain.gain.setValueAtTime(0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.1);
    }

    if (subStep % 4 === 2 && this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5800, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.018, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(time);
      noise.stop(time + 0.05);
    }
  }

  private triggerMusicStep(step: number, time: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const subStep = step % 32;
    const isSectionB = step >= 32;
    const melodyArr = isSectionB ? SeminaryAudio.MELODY_B : SeminaryAudio.MELODY_A;

    // 1. Baroque-arcade organ/harpsichord lead melody (on 8th-note grid: even subSteps)
    if (subStep % 2 === 0) {
      const idx = subStep;
      const midi = melodyArr[idx];
      if (midi > 0) {
        const freq = this.midiToFreq(midi);
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, time); // bright octave pipe-organ overtone

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2400, time);
        filter.frequency.exponentialRampToValueAtTime(950, time + 0.14);

        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.048, time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + 0.17);
        osc2.stop(time + 0.17);
      }
    }

    // 2. Driving bouncy octave bassline on every 8th note
    if (subStep % 2 === 0) {
      const bassMidi = SeminaryAudio.BASS_PATTERN[subStep];
      if (bassMidi > 0) {
        const freq = this.midiToFreq(bassMidi);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.075, time);
        gain.gain.exponentialRampToValueAtTime(0.002, time + 0.14);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.15);
      }
    }

    // 3. Kick drum on beats 1 & 3 (steps 0, 8, 16, 24) + syncopated drive
    if (subStep % 8 === 0 || subStep === 14 || subStep === 30) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

      gain.gain.setValueAtTime(0.14, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.12);
    }

    // 4. Snare / Clap on beats 2 & 4 (steps 4, 12, 20, 28)
    if (subStep % 8 === 4 && this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1850, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(time);
      noise.stop(time + 0.095);
    }

    // 5. Crisp off-beat hi-hat
    if (subStep % 2 === 1 && this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(6500, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.022, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(time);
      noise.stop(time + 0.04);
    }
  }

  public playFootstep(speedRatio: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const minInterval = Math.max(0.13, 0.24 - speedRatio * 0.09);
    if (now - this.lastStepTime < minInterval) return;
    this.lastStepTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const pitch = 115 + Math.random() * 25;
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.05);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playLaneShift(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(430, now + 0.075);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playJump(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.15);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playSlide(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.13);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playMedal(comboIndex = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const baseFreq = 760 + Math.min(comboIndex, 10) * 42;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.085);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.19);
    osc2.stop(now + 0.19);
  }

  public playNearMiss(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.05);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playTurbo(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playPowerup(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.29);
    });
  }

  public playStumble(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.24);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playBellToll(isCatch = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = isCatch ? [311.13, 277.18, 220] : [440, 554.37, 659.25];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * (isCatch ? 0.12 : 0.04);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.76);
    });
  }
}

export const seminaryAudio = new SeminaryAudio();
