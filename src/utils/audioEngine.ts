import { SoundSettings } from '../types/game';

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private isUnlocked = false;
  private isPageHidden = false;
  private settings: SoundSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    speechEnabled: true,
    masterMuted: false,
  };

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.isPageHidden = document.hidden;
        if (document.hidden) {
          this.stopBgmLoop();
        } else {
          this.syncBgm();
        }
      });
    }
  }

  private ensureContext(): AudioContext | null {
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

  public unlock() {
    this.isUnlocked = true;
    this.ensureContext();
    this.syncBgm();
  }

  public updateSettings(next: SoundSettings) {
    this.settings = { ...next };
    this.syncBgm();
  }

  private canPlaySfx(): boolean {
    return this.isUnlocked && !this.settings.masterMuted && this.settings.sfxEnabled;
  }

  private canPlayBgm(): boolean {
    return (
      this.isUnlocked &&
      !this.isPageHidden &&
      !this.settings.masterMuted &&
      this.settings.bgmEnabled
    );
  }

  private syncBgm() {
    if (this.canPlayBgm()) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    options: {
      type?: OscillatorType;
      volume?: number;
      delay?: number;
      attack?: number;
      slideTo?: number;
      harmonic?: number;
    } = {}
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const {
      type = 'sine',
      volume = 0.14,
      delay = 0,
      attack = 0.012,
      slideTo,
      harmonic,
    } = options;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);

    if (harmonic) {
      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * harmonic, now);
      overGain.gain.setValueAtTime(0.0001, now);
      overGain.gain.linearRampToValueAtTime(volume * 0.25, now + attack);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.7);
      over.connect(overGain);
      overGain.connect(ctx.destination);
      over.start(now);
      over.stop(now + duration + 0.02);
    }
  }

  // Original cozy "Christmas Magical Bells" music-box composition (F major pentatonic / Lydian sparkle)
  private readonly bgmMelody: Array<{ note: number | null; bass?: number | null }> = [
    { note: 523.25, bass: 174.61 }, // C5 / F3
    { note: 659.25 }, // E5
    { note: 783.99 }, // G5
    { note: 698.46 }, // F5
    { note: 659.25, bass: 220.0 }, // E5 / A3
    { note: 587.33 }, // D5
    { note: 523.25 }, // C5
    { note: null },
    { note: 587.33, bass: 233.08 }, // D5 / Bb3
    { note: 698.46 }, // F5
    { note: 880.0 }, // A5
    { note: 783.99 }, // G5
    { note: 659.25, bass: 196.0 }, // E5 / G3
    { note: 523.25 }, // C5
    { note: 587.33 }, // D5
    { note: null },
    { note: 698.46, bass: 174.61 }, // F5 / F3
    { note: 880.0 }, // A5
    { note: 1046.5 }, // C6
    { note: 880.0 }, // A5
    { note: 783.99, bass: 261.63 }, // G5 / C4
    { note: 659.25 }, // E5
    { note: 698.46 }, // F5
    { note: null },
  ];

  private startBgmLoop() {
    if (this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      if (!this.canPlayBgm()) return;
      const step = this.bgmMelody[this.bgmStep % this.bgmMelody.length];
      this.bgmStep += 1;

      if (step.note) {
        this.playTone(step.note, 0.72, {
          type: 'sine',
          volume: 0.032,
          attack: 0.015,
          harmonic: 2,
        });
      }
      if (step.bass) {
        this.playTone(step.bass, 1.15, {
          type: 'triangle',
          volume: 0.02,
          attack: 0.04,
        });
      }
    }, 520);
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playClick() {
    if (!this.canPlaySfx()) return;
    this.playTone(620, 0.08, { type: 'triangle', volume: 0.09, slideTo: 780 });
  }

  public playFlip() {
    if (!this.canPlaySfx()) return;
    this.playTone(440, 0.09, { type: 'sine', volume: 0.1, slideTo: 690 });
    this.playTone(880, 0.07, { type: 'triangle', volume: 0.04, delay: 0.03 });
  }

  public playMatch(combo = 1) {
    if (!this.canPlaySfx()) return;
    const pitchBoost = Math.min(combo - 1, 5) * 45;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n + pitchBoost, 0.36, {
        type: 'sine',
        volume: 0.12,
        delay: idx * 0.065,
        harmonic: 2,
      });
    });
  }

  public playCombo(combo: number) {
    if (!this.canPlaySfx()) return;
    const base = 659.25 + Math.min(combo, 5) * 55;
    [base, base * 1.25, base * 1.5, base * 2].forEach((freq, idx) => {
      this.playTone(freq, 0.42, {
        type: 'sine',
        volume: 0.13,
        delay: idx * 0.055,
        harmonic: 3,
      });
    });
  }

  public playMismatch() {
    if (!this.canPlaySfx()) return;
    this.playTone(349.23, 0.16, { type: 'triangle', volume: 0.09, slideTo: 311 });
    this.playTone(293.66, 0.22, { type: 'triangle', volume: 0.08, delay: 0.11 });
  }

  public playHint() {
    if (!this.canPlaySfx()) return;
    [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
      this.playTone(freq, 0.3, {
        type: 'sine',
        volume: 0.1,
        delay: idx * 0.05,
        harmonic: 2,
      });
    });
  }

  public playUnlock() {
    if (!this.canPlaySfx()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      this.playTone(freq, 0.45, {
        type: 'sine',
        volume: 0.12,
        delay: idx * 0.08,
        harmonic: 2,
      });
    });
  }

  public playVictory() {
    if (!this.canPlaySfx()) return;
    const fanfare = [
      { f: 523.25, d: 0 },
      { f: 659.25, d: 0.1 },
      { f: 783.99, d: 0.2 },
      { f: 1046.5, d: 0.32 },
      { f: 880.0, d: 0.48 },
      { f: 1046.5, d: 0.6 },
      { f: 1318.51, d: 0.75 },
    ];
    fanfare.forEach(({ f, d }) => {
      this.playTone(f, 0.52, {
        type: 'sine',
        volume: 0.14,
        delay: d,
        harmonic: 2,
      });
    });
  }

  public speakWord(word: string, force = false) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (this.settings.masterMuted && !force) return;
    if (!this.settings.speechEnabled && !force) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.88;
      utter.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang === 'en-US' && /Google|Samantha|Aria|Jenny|Natural/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang === 'en-GB') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));

      if (preferred) {
        utter.voice = preferred;
        utter.lang = preferred.lang;
      }

      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore speech errors so gameplay is never interrupted
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
