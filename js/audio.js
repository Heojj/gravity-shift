(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  class AudioManager {
    constructor(settings) {
      this.settings = Object.assign(
        { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.45, sfxVolume: 0.7 },
        settings || {}
      );
      this.ctx = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.bgmFilter = null;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmRunning = false;
      this.bgmPaused = false;
      this.gravityInverted = false;
      this.chronoSlow = false;
      this.sectorTheme = 0;
      this.musicIntensity = 0; // 0: normal, 1: combo >= 2x / boss active, 2: combo >= 3x / boss overdrive
    }

    ensureContext() {
      if (typeof window === 'undefined') return false;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.value = 1150;

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.settings.bgmEnabled ? this.settings.bgmVolume * 0.32 : 0;

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;

        this.bgmFilter.connect(this.bgmGain);
        this.bgmGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    unlock() {
      if (this.ensureContext() && this.settings.bgmEnabled && !this.bgmRunning) {
        this.startBGM();
      }
    }

    applySettings(settings) {
      this.settings = Object.assign(this.settings, settings || {});
      if (this.ctx && this.bgmGain && this.sfxGain) {
        const now = this.ctx.currentTime;
        const targetBgm = this.settings.bgmEnabled && !this.bgmPaused ? this.settings.bgmVolume * 0.32 : 0;
        const targetSfx = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
        this.bgmGain.gain.setTargetAtTime(targetBgm, now, 0.04);
        this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.02);
      }
      if (this.settings.bgmEnabled && this.ctx && !this.bgmRunning) {
        this.startBGM();
      } else if (!this.settings.bgmEnabled && this.bgmRunning) {
        this.stopBGM();
      }
    }

    _updateBgmFilter() {
      if (!this.ctx || !this.bgmFilter) return;
      const base = this.chronoSlow ? 440 : this.gravityInverted ? 1850 : 1080;
      const boost = this.chronoSlow ? 60 : (this.musicIntensity || 0) * 380;
      this.bgmFilter.frequency.setTargetAtTime(base + boost, this.ctx.currentTime, 0.08);
    }

    setGravityMood(isInverted) {
      this.gravityInverted = Boolean(isInverted);
      this._updateBgmFilter();
    }

    setChronoSlow(active) {
      const next = Boolean(active);
      if (this.chronoSlow === next) return;
      this.chronoSlow = next;
      this._updateBgmFilter();
    }

    setMusicIntensity(level) {
      const clamped = Math.max(0, Math.min(2, Math.floor(Number(level) || 0)));
      if (this.musicIntensity === clamped) return;
      this.musicIntensity = clamped;
      this._updateBgmFilter();
    }

    setSectorTheme(themeIndex) {
      const idx = Math.max(0, Number(themeIndex) || 0);
      let next;
      if (idx === 18) next = 7; // Chapter 6 Boss: CHRONOS-∞
      else if (idx === 16 || idx === 17) next = 6; // Chapter 6 Void Prism sectors
      else if (idx === 9 || idx === 12 || idx === 15) next = 5; // Chapter 3-5 Bosses
      else next = idx % 5;
      if (this.sectorTheme === next) return;
      this.sectorTheme = next;
      if (this.bgmRunning) {
        this.stopBGM();
        this.startBGM();
      }
    }

    setPaused(paused) {
      this.bgmPaused = Boolean(paused);
      if (this.ctx && this.bgmGain) {
        const target = this.settings.bgmEnabled && !this.bgmPaused ? this.settings.bgmVolume * 0.32 : 0;
        this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
      }
    }

    startBGM() {
      if (!this.ensureContext() || !this.settings.bgmEnabled || this.bgmRunning) return;
      this.bgmRunning = true;

      // Five distinct sci-fi musical tracks per sector mood (tempos, basslines, arps & percussion)
      const tracks = [
        {
          ms: 230,
          perc: false,
          bass: [65.41, 65.41, 77.78, 58.27], // C minor ambient
          arp: [261.63, 311.13, 392.0, 466.16, 392.0, 311.13, 293.66, 392.0, 261.63, 311.13, 523.25, 466.16, 392.0, 349.23, 311.13, 293.66],
        },
        {
          ms: 195,
          perc: true,
          bass: [55.0, 55.0, 65.41, 49.0], // A minor driving corridor
          arp: [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 246.94, 329.63, 220.0, 329.63, 440.0, 392.0, 329.63, 293.66, 261.63, 246.94],
        },
        {
          ms: 215,
          perc: false,
          bass: [73.42, 65.41, 58.27, 65.41], // D Dorian quantum maze
          arp: [293.66, 349.23, 440.0, 493.88, 587.33, 493.88, 440.0, 349.23, 293.66, 329.63, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
        },
        {
          ms: 180,
          perc: true,
          bass: [82.41, 82.41, 73.42, 61.74], // E minor runaway lab
          arp: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 369.99, 493.88, 329.63, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 369.99],
        },
        {
          ms: 165,
          perc: true,
          bass: [65.41, 77.78, 87.31, 58.27], // High-energy Singularity Synthwave
          arp: [261.63, 392.0, 311.13, 523.25, 466.16, 392.0, 311.13, 466.16, 261.63, 392.0, 523.25, 622.25, 587.33, 523.25, 466.16, 392.0],
        },
        {
          ms: 142,
          perc: true,
          bass: [55.0, 55.0, 61.74, 65.41], // Boss Battle: ZERO-CORE AEGIS-IX / SINGULARITY / HYPERION
          arp: [220.0, 233.08, 329.63, 440.0, 349.23, 329.63, 233.08, 329.63, 220.0, 293.66, 440.0, 466.16, 440.0, 349.23, 329.63, 233.08],
        },
        {
          ms: 205,
          perc: false,
          chronoTick: true,
          bass: [92.5, 82.41, 73.42, 82.41], // Chapter 6 Void Prism: crystalline F# Lydian stasis theme
          arp: [369.99, 466.16, 554.37, 622.25, 739.99, 622.25, 554.37, 466.16, 369.99, 493.88, 622.25, 739.99, 659.25, 554.37, 466.16, 415.3],
        },
        {
          ms: 136,
          perc: true,
          chronoTick: true,
          bass: [61.74, 65.41, 73.42, 58.27], // Chapter 6 Boss: CHRONOS-∞ Pendulum Overdrive
          arp: [246.94, 261.63, 369.99, 493.88, 392.0, 369.99, 261.63, 369.99, 246.94, 329.63, 493.88, 523.25, 493.88, 392.0, 369.99, 261.63],
        },
      ];

      const tr = tracks[this.sectorTheme % tracks.length];

      const scheduleTick = () => {
        if (!this.bgmRunning || !this.ctx || !this.settings.bgmEnabled) return;
        if (this.bgmPaused || this.ctx.state !== 'running') return;

        const now = this.ctx.currentTime;
        const step = this.bgmStep++;

        // Inside Chrono Stasis Field: dilate rhythmic density (skip odd arp ticks) & pitch-shift down
        if (this.chronoSlow && step % 2 === 1) return;
        const pitchScale = this.chronoSlow ? 0.78 : 1.0;

        // Pulsing sub bass every 4 steps
        if (step % 4 === 0) {
          const bassFreq = tr.bass[Math.floor(step / 4) % tr.bass.length] * pitchScale;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(bassFreq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.27, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
          osc.connect(gain);
          gain.connect(this.bgmFilter);
          osc.start(now);
          osc.stop(now + 0.65);

          // Crisp synth kick on energetic tracks
          if (tr.perc) {
            const kick = this.ctx.createOscillator();
            const kGain = this.ctx.createGain();
            kick.type = 'sine';
            kick.frequency.setValueAtTime(125, now);
            kick.frequency.exponentialRampToValueAtTime(38, now + 0.11);
            kGain.gain.setValueAtTime(0.28, now);
            kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            kick.connect(kGain);
            kGain.connect(this.bgmGain);
            kick.start(now);
            kick.stop(now + 0.14);
          }
        }

        // Off-beat subtle hi-hat tick on energetic tracks or adaptive intensity >= 1
        const intensity = this.musicIntensity || 0;
        if ((tr.perc || intensity >= 1) && step % 2 === 1) {
          const hat = this.ctx.createOscillator();
          const hGain = this.ctx.createGain();
          hat.type = 'square';
          hat.frequency.setValueAtTime(3800 + (step % 4) * 320 + intensity * 450, now);
          hGain.gain.setValueAtTime(intensity >= 2 ? 0.046 : 0.032, now);
          hGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
          hat.connect(hGain);
          hGain.connect(this.bgmGain);
          hat.start(now);
          hat.stop(now + 0.04);
        }

        // Crystalline clockwork tick on Chapter 6 Void Prism / CHRONOS-∞ tracks
        if (tr.chronoTick && step % 2 === 0) {
          const tick = this.ctx.createOscillator();
          const tGain = this.ctx.createGain();
          tick.type = 'sine';
          tick.frequency.setValueAtTime((step % 4 === 0 ? 1760 : 1320) * pitchScale, now);
          tGain.gain.setValueAtTime(0.036, now);
          tGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.045);
          tick.connect(tGain);
          tGain.connect(this.bgmGain);
          tick.start(now);
          tick.stop(now + 0.05);
        }

        // Ethereal synth arp note
        const arpFreq = tr.arp[step % tr.arp.length] * (this.gravityInverted ? 1.122 : 1.0) * pitchScale;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(arpFreq, now);
        gain2.gain.setValueAtTime(0.001, now);
        gain2.gain.linearRampToValueAtTime(0.14, now + 0.02);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc2.connect(gain2);
        gain2.connect(this.bgmFilter);
        osc2.start(now);
        osc2.stop(now + 0.24);

        // Adaptive Layer 1 (Combo >= 2.0x / Boss Active): Shimmering octave lead pulse
        if (intensity >= 1 && step % 2 === 0) {
          const lead = this.ctx.createOscillator();
          const lGain = this.ctx.createGain();
          lead.type = 'sine';
          lead.frequency.setValueAtTime(arpFreq * 2, now);
          lGain.gain.setValueAtTime(0.001, now);
          lGain.gain.linearRampToValueAtTime(intensity >= 2 ? 0.085 : 0.055, now + 0.015);
          lGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
          lead.connect(lGain);
          lGain.connect(this.bgmFilter);
          lead.start(now);
          lead.stop(now + 0.18);
        }

        // Adaptive Layer 2 (Combo 3.0x Peak / Boss Overdrive): Fifth harmonic drive on downbeats
        if (intensity >= 2 && step % 4 === 0) {
          const bassFreq = tr.bass[Math.floor(step / 4) % tr.bass.length];
          const fifth = this.ctx.createOscillator();
          const fGain = this.ctx.createGain();
          fifth.type = 'sawtooth';
          fifth.frequency.setValueAtTime(bassFreq * 3, now);
          fGain.gain.setValueAtTime(0.001, now);
          fGain.gain.linearRampToValueAtTime(0.07, now + 0.02);
          fGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
          fifth.connect(fGain);
          fGain.connect(this.bgmFilter);
          fifth.start(now);
          fifth.stop(now + 0.32);
        }
      };

      scheduleTick();
      this.bgmTimer = window.setInterval(scheduleTick, tr.ms);
    }

    stopBGM() {
      this.bgmRunning = false;
      if (this.bgmTimer !== null) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    _playTone(opts) {
      if (!this.settings.sfxEnabled || !this.ensureContext()) return;
      const now = this.ctx.currentTime + (opts.delay || 0);
      const dur = opts.duration || 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freqStart, now);
      if (opts.freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, opts.freqEnd), now + dur);
      }

      const vol = opts.volume !== undefined ? opts.volume : 0.25;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + (opts.attack || 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playStep() {
      this._playTone({ type: 'triangle', freqStart: 165, freqEnd: 90, duration: 0.045, volume: 0.09 });
    }

    playJump() {
      this._playTone({ type: 'sine', freqStart: 240, freqEnd: 520, duration: 0.13, volume: 0.22 });
      this._playTone({ type: 'triangle', freqStart: 140, freqEnd: 320, duration: 0.1, volume: 0.12 });
    }

    playLand() {
      this._playTone({ type: 'sine', freqStart: 130, freqEnd: 52, duration: 0.09, volume: 0.18 });
    }

    playGravityFlip(gravityDir) {
      if (gravityDir === -1) {
        // Flipping UP -> shimmering ascending magnetic sweep
        this._playTone({ type: 'sine', freqStart: 220, freqEnd: 740, duration: 0.19, volume: 0.28 });
        this._playTone({ type: 'triangle', freqStart: 330, freqEnd: 980, duration: 0.16, volume: 0.15, delay: 0.02 });
      } else {
        // Flipping DOWN -> crisp descending polarity snap
        this._playTone({ type: 'sine', freqStart: 680, freqEnd: 210, duration: 0.19, volume: 0.28 });
        this._playTone({ type: 'triangle', freqStart: 880, freqEnd: 290, duration: 0.16, volume: 0.15, delay: 0.02 });
      }
    }

    playCrystal(count) {
      const pitchBoost = Math.min(1.5, 1 + ((count || 1) % 8) * 0.055);
      this._playTone({ type: 'sine', freqStart: 660 * pitchBoost, freqEnd: 990 * pitchBoost, duration: 0.12, volume: 0.24 });
      this._playTone({ type: 'triangle', freqStart: 990 * pitchBoost, freqEnd: 1320 * pitchBoost, duration: 0.16, volume: 0.16, delay: 0.05 });
    }

    playRelic() {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, idx) => {
        this._playTone({ type: 'triangle', freqStart: f, freqEnd: f * 1.02, duration: 0.28, volume: 0.18, delay: idx * 0.055 });
      });
    }

    playCheckpoint() {
      this._playTone({ type: 'sine', freqStart: 440, freqEnd: 660, duration: 0.15, volume: 0.22 });
      this._playTone({ type: 'sine', freqStart: 660, freqEnd: 880, duration: 0.2, volume: 0.2, delay: 0.08 });
    }

    playSwitch() {
      this._playTone({ type: 'square', freqStart: 320, freqEnd: 640, duration: 0.12, volume: 0.14 });
      this._playTone({ type: 'sine', freqStart: 640, freqEnd: 960, duration: 0.22, volume: 0.2, delay: 0.07 });
    }

    playWindWhoosh() {
      this._playTone({ type: 'sine', freqStart: 220, freqEnd: 480, duration: 0.16, volume: 0.12 });
      this._playTone({ type: 'triangle', freqStart: 360, freqEnd: 620, duration: 0.14, volume: 0.08, delay: 0.03 });
    }

    playChronoShift(entering) {
      if (entering) {
        this._playTone({ type: 'sine', freqStart: 820, freqEnd: 260, duration: 0.22, volume: 0.18 });
        this._playTone({ type: 'triangle', freqStart: 1240, freqEnd: 420, duration: 0.18, volume: 0.1, delay: 0.025 });
      } else {
        this._playTone({ type: 'sine', freqStart: 280, freqEnd: 780, duration: 0.16, volume: 0.14 });
      }
    }

    playResonanceTick(remaining) {
      const f = remaining <= 1 ? 880 : remaining <= 2 ? 740 : 620;
      this._playTone({ type: 'triangle', freqStart: f, freqEnd: f * 0.92, duration: 0.075, volume: 0.14 });
    }

    playGateClose() {
      this._playTone({ type: 'sawtooth', freqStart: 360, freqEnd: 140, duration: 0.18, volume: 0.15 });
    }

    playFlux() {
      this._playTone({ type: 'sine', freqStart: 420, freqEnd: 1120, duration: 0.22, volume: 0.24 });
    }

    playBoost() {
      this._playTone({ type: 'sawtooth', freqStart: 180, freqEnd: 680, duration: 0.2, volume: 0.16 });
      this._playTone({ type: 'sine', freqStart: 360, freqEnd: 880, duration: 0.18, volume: 0.2 });
    }

    playBumper() {
      this._playTone({ type: 'sine', freqStart: 320, freqEnd: 780, duration: 0.15, volume: 0.24 });
      this._playTone({ type: 'triangle', freqStart: 640, freqEnd: 1120, duration: 0.14, volume: 0.16, delay: 0.025 });
    }

    playComboTier(multiplier) {
      const mult = Number(multiplier) || 1.2;
      const base = mult >= 3.0 ? 783.99 : mult >= 2.0 ? 659.25 : mult >= 1.5 ? 587.33 : 523.25;
      this._playTone({ type: 'triangle', freqStart: base, freqEnd: base * 1.25, duration: 0.12, volume: 0.16 });
      this._playTone({ type: 'sine', freqStart: base * 1.5, freqEnd: base * 2.0, duration: 0.18, volume: 0.14, delay: 0.045 });
    }

    playWarp() {
      this._playTone({ type: 'sine', freqStart: 320, freqEnd: 1180, duration: 0.18, volume: 0.25 });
      this._playTone({ type: 'triangle', freqStart: 920, freqEnd: 380, duration: 0.2, volume: 0.16, delay: 0.03 });
    }

    playCrumble() {
      this._playTone({ type: 'square', freqStart: 220, freqEnd: 75, duration: 0.16, volume: 0.15 });
    }

    playDeath() {
      this._playTone({ type: 'sawtooth', freqStart: 320, freqEnd: 58, duration: 0.34, volume: 0.26 });
      this._playTone({ type: 'square', freqStart: 190, freqEnd: 42, duration: 0.28, volume: 0.18, delay: 0.04 });
    }

    playRespawn() {
      this._playTone({ type: 'sine', freqStart: 280, freqEnd: 680, duration: 0.16, volume: 0.2 });
      this._playTone({ type: 'triangle', freqStart: 520, freqEnd: 920, duration: 0.14, volume: 0.12, delay: 0.04 });
    }

    playPulseWave() {
      this._playTone({ type: 'sawtooth', freqStart: 120, freqEnd: 460, duration: 0.28, volume: 0.24 });
      this._playTone({ type: 'sine', freqStart: 540, freqEnd: 180, duration: 0.34, volume: 0.2, delay: 0.05 });
    }

    playBossHit() {
      this._playTone({ type: 'sawtooth', freqStart: 380, freqEnd: 85, duration: 0.32, volume: 0.28 });
      this._playTone({ type: 'square', freqStart: 640, freqEnd: 980, duration: 0.22, volume: 0.2, delay: 0.06 });
    }

    playBossDefeat() {
      const notes = [330, 440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        this._playTone({
          type: i >= 4 ? 'sine' : 'sawtooth',
          freqStart: f,
          freqEnd: f * 1.03,
          duration: i === notes.length - 1 ? 0.65 : 0.2,
          volume: 0.22,
          delay: i * 0.08,
        });
      });
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        this._playTone({
          type: i === notes.length - 1 ? 'sine' : 'triangle',
          freqStart: f,
          freqEnd: f,
          duration: i === notes.length - 1 ? 0.55 : 0.18,
          volume: 0.22,
          delay: i * 0.085,
        });
      });
    }

    playUiClick() {
      this._playTone({ type: 'sine', freqStart: 620, freqEnd: 840, duration: 0.06, volume: 0.16 });
    }

    playUiHover() {
      this._playTone({ type: 'sine', freqStart: 480, freqEnd: 540, duration: 0.035, volume: 0.06 });
    }
  }

  GS.AudioManager = AudioManager;
})(typeof window !== 'undefined' ? window : globalThis);
