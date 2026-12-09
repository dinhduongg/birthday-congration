/**
 * Bộ tổng hợp nhạc nền Happy Birthday phong cách hộp nhạc / lo-fi ấm áp
 * hoàn toàn bằng Web Audio API — không phụ thuộc file hay đường dẫn âm thanh bên ngoài.
 */

type NoteEvent = {
  /** Tần số nốt giai điệu (Hz), null nếu là dấu lặng */
  freq: number | null;
  /** Độ dài tính theo phách */
  beats: number;
  /** Hợp âm đệm ấm nhẹ (nếu có tại phách này) */
  chord?: number[];
};

// Tần số chuẩn (A4 = 440Hz) ở giọng Fa trưởng (F Major) — âm sắc ngọt, ấm, không chói
const NOTE = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
  // Hợp âm trầm ấm
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  D3: 146.83,
  C3: 130.81,
};

const CHORD_FMAJ7 = [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4];
const CHORD_C7 = [NOTE.G3, NOTE.Bb3, NOTE.C4, NOTE.E4];
const CHORD_BBMAJ7 = [NOTE.Bb3, NOTE.D4, NOTE.F4, NOTE.A4];
const CHORD_DM7 = [NOTE.D3, NOTE.A3, NOTE.C4, NOTE.F4];

const HAPPY_BIRTHDAY_SCORE: NoteEvent[] = [
  // Câu 1: Happy birthday to you
  { freq: NOTE.C5, beats: 0.72 },
  { freq: NOTE.C5, beats: 0.28 },
  { freq: NOTE.D5, beats: 1.0, chord: CHORD_FMAJ7 },
  { freq: NOTE.C5, beats: 1.0 },
  { freq: NOTE.F5, beats: 1.0 },
  { freq: NOTE.E5, beats: 2.0, chord: CHORD_C7 },

  // Câu 2: Happy birthday to you
  { freq: NOTE.C5, beats: 0.72 },
  { freq: NOTE.C5, beats: 0.28 },
  { freq: NOTE.D5, beats: 1.0, chord: CHORD_C7 },
  { freq: NOTE.C5, beats: 1.0 },
  { freq: NOTE.G5, beats: 1.0 },
  { freq: NOTE.F5, beats: 2.0, chord: CHORD_FMAJ7 },

  // Câu 3: Happy birthday dear friend
  { freq: NOTE.C5, beats: 0.72 },
  { freq: NOTE.C5, beats: 0.28 },
  { freq: NOTE.C6, beats: 1.0, chord: CHORD_DM7 },
  { freq: NOTE.A5, beats: 1.0 },
  { freq: NOTE.F5, beats: 1.0, chord: CHORD_BBMAJ7 },
  { freq: NOTE.E5, beats: 1.0 },
  { freq: NOTE.D5, beats: 1.6 },
  { freq: null, beats: 0.4 },

  // Câu 4: Happy birthday to you
  { freq: NOTE.Bb5, beats: 0.72 },
  { freq: NOTE.Bb5, beats: 0.28 },
  { freq: NOTE.A5, beats: 1.0, chord: CHORD_FMAJ7 },
  { freq: NOTE.F5, beats: 1.0 },
  { freq: NOTE.G5, beats: 1.0, chord: CHORD_C7 },
  { freq: NOTE.F5, beats: 2.6, chord: CHORD_FMAJ7 },

  // Khoảng lặng thở nhẹ trước khi lặp lại
  { freq: null, beats: 1.8 },
];

export class LofiMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private melodyBus: GainNode | null = null;
  private isPlaying = false;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;

  /** Tempo chậm rãi, thư giãn kiểu hộp nhạc lo-fi */
  private readonly bpm = 86;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      // Master gain để fade-in / fade-out mượt không gây tiếng "tách"
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Bộ lọc thông thấp giữ chất âm ấm, mềm mại kiểu lo-fi
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(2350, this.ctx.currentTime);
      lowpass.Q.setValueAtTime(0.7, this.ctx.currentTime);

      // Echo nhẹ tạo chiều sâu không gian hộp nhạc
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.32, this.ctx.currentTime);

      const feedback = this.ctx.createGain();
      feedback.gain.setValueAtTime(0.24, this.ctx.currentTime);

      const wetGain = this.ctx.createGain();
      wetGain.gain.setValueAtTime(0.28, this.ctx.currentTime);

      const melodyBus = this.ctx.createGain();
      melodyBus.gain.setValueAtTime(1.0, this.ctx.currentTime);

      // Dry path
      melodyBus.connect(lowpass);
      // Wet echo path
      melodyBus.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(lowpass);

      lowpass.connect(master);
      master.connect(this.ctx.destination);

      this.masterGain = master;
      this.melodyBus = melodyBus;
    }

    return this.ctx;
  }

  private playMusicBoxNote(freq: number, startTime: number, durationSec: number): void {
    if (!this.ctx || !this.melodyBus) return;

    const now = startTime;
    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.22, now + 0.016);
    noteGain.gain.exponentialRampToValueAtTime(
      0.0008,
      now + Math.max(1.25, durationSec * 1.45)
    );

    // Sóng chính (sine ấm như phím hộp nhạc)
    const fundamental = this.ctx.createOscillator();
    fundamental.type = "sine";
    fundamental.frequency.setValueAtTime(freq, now);

    // Hài âm nhẹ (tạo tiếng lanh canh trong trẻo)
    const shimmer = this.ctx.createOscillator();
    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.045, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.35);

    fundamental.connect(noteGain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(noteGain);
    noteGain.connect(this.melodyBus);

    const stopAt = now + Math.max(1.35, durationSec * 1.55);
    fundamental.start(now);
    shimmer.start(now);
    fundamental.stop(stopAt);
    shimmer.stop(stopAt);
  }

  private playWarmPadChord(freqs: number[], startTime: number): void {
    if (!this.ctx || !this.melodyBus) return;

    const padDuration = 2.6;
    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.melodyBus) return;
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      // Detune cực nhẹ tạo cảm giác analog lo-fi
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.036, startTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0005, startTime + padDuration);

      osc.connect(gain);
      gain.connect(this.melodyBus);

      osc.start(startTime);
      osc.stop(startTime + padDuration + 0.08);
    });
  }

  private schedule = (): void => {
    if (!this.isPlaying || !this.ctx) return;

    const secondsPerBeat = 60 / this.bpm;
    const lookAheadSec = 0.25;

    while (this.nextNoteTime < this.ctx.currentTime + lookAheadSec) {
      const event = HAPPY_BIRTHDAY_SCORE[this.stepIndex];
      const dur = event.beats * secondsPerBeat;

      if (event.chord) {
        this.playWarmPadChord(event.chord, this.nextNoteTime);
      }
      if (event.freq !== null) {
        this.playMusicBoxNote(event.freq, this.nextNoteTime, dur);
      }

      this.nextNoteTime += dur;
      this.stepIndex = (this.stepIndex + 1) % HAPPY_BIRTHDAY_SCORE.length;
    }

    this.timerId = window.setTimeout(this.schedule, 80);
  };

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    // Trình duyệt di động có thể vẫn giữ trạng thái suspended nếu chưa có chạm tay
    if (ctx.state !== "running") {
      return false;
    }

    if (this.isPlaying) return true;

    this.isPlaying = true;
    this.stepIndex = 0;
    this.nextNoteTime = ctx.currentTime + 0.08;

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      ctx.currentTime
    );
    this.masterGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.35);

    this.schedule();
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.melodyBus = null;
    }
  }
}
