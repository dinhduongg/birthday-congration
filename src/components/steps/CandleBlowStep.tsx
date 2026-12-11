"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Mic, MicOff, Sparkles, Wind } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { fireCandleCelebrationConfetti } from "@/lib/confetti";

interface CandleBlowStepProps {
  onCandleBlownOut: () => void;
  onComplete: () => void;
}

type MicStatus =
  | "idle"
  | "requesting"
  | "calibrating"
  | "listening"
  | "needs-https"
  | "denied"
  | "unsupported";

export function CandleBlowStep({
  onCandleBlownOut,
  onComplete,
}: CandleBlowStepProps) {
  const [isBlownOut, setIsBlownOut] = useState(false);
  const [blowDirection, setBlowDirection] = useState<1 | -1>(1);
  const [micState, setMicState] = useState<MicStatus>("idle");

  const blownRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);

  // MotionValues chạy trực tiếp trên GPU (không gây re-render React 60-120fps khi thổi/vuốt)
  const breathMv = useMotionValue(0);
  const swipeMv = useMotionValue(0);
  const meterMv = useMotionValue(0.12);

  const smoothBreath = useSpring(breathMv, {
    stiffness: 135,
    damping: 18,
    mass: 0.45,
  });
  const smoothSwipe = useSpring(swipeMv, {
    stiffness: 220,
    damping: 22,
    mass: 0.4,
  });
  const smoothMeter = useSpring(meterMv, {
    stiffness: 170,
    damping: 24,
  });

  // Biến đổi mượt của ngọn lửa theo luồng gió & lực vuốt
  const flameSkewX = useTransform(
    [smoothSwipe, smoothBreath],
    ([s, b]: number[]) => s + b * 26
  );
  const flameRotate = useTransform(
    [smoothSwipe, smoothBreath],
    ([s, b]: number[]) => s * 0.42 + b * 12
  );
  const flameScaleX = useTransform(smoothBreath, [0, 1], [1, 0.72]);
  const flameScaleY = useTransform(smoothBreath, [0, 1], [1, 0.74]);

  const stopMicrophone = useCallback(() => {
    if (micRafRef.current !== null) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
  }, []);

  const extinguishCandle = useCallback(
    (direction: 1 | -1 = 1) => {
      if (blownRef.current) return;
      blownRef.current = true;
      stopMicrophone();

      setBlowDirection(direction);
      meterMv.set(1);
      breathMv.set(0);
      swipeMv.set(0);
      setIsBlownOut(true);

      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate([14, 28, 18]);
        } catch {
          // Ignore on unsupported browsers
        }
      }

      // Nhịp 1: Ngọn lửa nghiêng & tắt phụt -> Nhịp 2 (180ms): Nền bừng sáng & bung pháo giấy
      window.setTimeout(() => {
        onCandleBlownOut();
        fireCandleCelebrationConfetti();
      }, 180);

      // Nhịp 3 (2050ms): Sau khi làn khói & lời chúc gửi điều ước lắng xuống -> mở Bento Grid
      window.setTimeout(() => {
        onComplete();
      }, 2050);
    },
    [breathMv, meterMv, onCandleBlownOut, onComplete, stopMicrophone, swipeMv]
  );

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, [stopMicrophone]);

  const enableMicrophone = async () => {
    if (
      blownRef.current ||
      micState === "listening" ||
      micState === "calibrating" ||
      micState === "requesting"
    ) {
      return;
    }

    if (typeof window === "undefined" || typeof navigator === "undefined") {
      setMicState("unsupported");
      return;
    }

    if (!window.isSecureContext) {
      setMicState("needs-https");
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicState("unsupported");
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) {
      setMicState("unsupported");
      return;
    }

    setMicState("requesting");

    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = new AudioCtx();
      micCtxRef.current = audioCtx;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
    } catch {
      stopMicrophone();
      setMicState("unsupported");
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch (constraintErr) {
        const errName =
          constraintErr instanceof DOMException ? constraintErr.name : "";
        if (
          errName === "OverconstrainedError" ||
          errName === "TypeError" ||
          errName === "NotSupportedError"
        ) {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw constraintErr;
        }
      }

      if (blownRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        stopMicrophone();
        return;
      }

      micStreamRef.current = stream;

      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;

      // Giữ kết nối WebKit Safari không bị ngủ AnalyserNode (âm lượng = 0 tránh hú loa)
      const silentSink = audioCtx.createGain();
      silentSink.gain.setValueAtTime(0, audioCtx.currentTime);

      source.connect(analyser);
      analyser.connect(silentSink);
      silentSink.connect(audioCtx.destination);

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      meterMv.set(0.14);
      setMicState("calibrating");

      const startTime = performance.now();
      let lastTime = startTime;
      const SETTLE_MS = 280;
      const CALIBRATE_END_MS = 720;

      let calSamples = 0;
      let calRmsSum = 0;
      let calLowSum = 0;
      let ambientRms = 0.025;
      let ambientLow = 28;
      let isCalibrated = false;
      let charge = 0;

      const sampleAudio = (now: number) => {
        if (blownRef.current) return;

        const elapsedMs = now - startTime;
        const dtSec = Math.min(0.08, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;

        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const normalized = (timeData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / timeData.length);

        const lowBins = Math.min(20, freqData.length);
        let lowSum = 0;
        for (let i = 1; i < lowBins; i++) {
          lowSum += freqData[i];
        }
        const lowAvg = lowSum / Math.max(1, lowBins - 1);

        if (elapsedMs < SETTLE_MS) {
          micRafRef.current = window.requestAnimationFrame(sampleAudio);
          return;
        }

        if (elapsedMs < CALIBRATE_END_MS) {
          calSamples += 1;
          calRmsSum += rms;
          calLowSum += lowAvg;
          micRafRef.current = window.requestAnimationFrame(sampleAudio);
          return;
        }

        if (!isCalibrated) {
          isCalibrated = true;
          if (calSamples > 0) {
            ambientRms = Math.min(0.22, calRmsSum / calSamples);
            ambientLow = Math.min(155, calLowSum / calSamples);
          }
          meterMv.set(0.08);
          setMicState("listening");
        }

        const rmsThreshold = Math.max(0.095, ambientRms * 2.5 + 0.045);
        const lowThreshold = Math.max(78, ambientLow * 1.85 + 28);
        const strongPuffRms = Math.max(0.18, ambientRms * 3.4 + 0.07);

        const isBlowing =
          (rms > rmsThreshold && lowAvg > lowThreshold) || rms > strongPuffRms;

        if (isBlowing) {
          const rmsExcess = Math.min(
            1,
            Math.max(0, (rms - rmsThreshold) / Math.max(0.08, rmsThreshold))
          );
          const lowExcess = Math.min(
            1,
            Math.max(0, (lowAvg - lowThreshold) / Math.max(45, lowThreshold * 0.7))
          );
          const intensity = Math.min(
            1,
            0.35 + Math.max(rmsExcess, lowExcess) * 0.65
          );
          breathMv.set(intensity);
          charge = Math.min(1, charge + dtSec * (1.15 + intensity * 0.85));
          meterMv.set(Math.max(0.08, Math.max(intensity * 0.65, charge)));
        } else {
          ambientRms = ambientRms * 0.985 + rms * 0.015;
          ambientLow = ambientLow * 0.985 + lowAvg * 0.015;

          const subtleMove = Math.min(
            0.18,
            Math.max(0, (rms - ambientRms) / Math.max(0.12, rmsThreshold)) * 0.2
          );
          breathMv.set(subtleMove);
          charge = Math.max(0, charge - dtSec * 1.45);
          meterMv.set(Math.max(0.08, Math.max(subtleMove * 0.4, charge)));
        }

        if (charge >= 1) {
          extinguishCandle(1);
          return;
        }

        micRafRef.current = window.requestAnimationFrame(sampleAudio);
      };

      micRafRef.current = window.requestAnimationFrame(sampleAudio);
    } catch (err) {
      stopMicrophone();
      const errName = err instanceof DOMException ? err.name : "";
      if (
        errName === "NotAllowedError" ||
        errName === "PermissionDeniedError" ||
        errName === "SecurityError"
      ) {
        setMicState("denied");
      } else {
        setMicState("unsupported");
      }
    }
  };

  // Xử lý chạm & vuốt mượt trực tiếp qua MotionValue (0 re-render khi kéo)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const clamped = Math.max(-30, Math.min(30, dx * 0.72));
    swipeMv.set(clamped);

    if (Math.abs(dx) >= 26) {
      didSwipeRef.current = true;
      pointerStartRef.current = null;
      extinguishCandle(dx >= 0 ? 1 : -1);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current) return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    swipeMv.set(0);

    if (start && !didSwipeRef.current) {
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist < 22) {
        extinguishCandle(1);
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    swipeMv.set(0);
  };

  const { copy } = birthdayConfig;

  const micNotice =
    micState === "needs-https"
      ? copy.step2.micNeedsHttps
      : micState === "denied"
        ? copy.step2.micDenied
        : micState === "unsupported"
          ? copy.step2.micUnsupported
          : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div className="w-full max-w-[400px]">
        {/* Dòng dẫn đầu màn hình — cố định chiều cao tối thiểu để bánh kem KHÔNG bị nhảy vị trí */}
        <div className="flex min-h-[132px] flex-col justify-end">
          <AnimatePresence mode="wait">
            {!isBlownOut ? (
              <motion.div
                key="prompt-header"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2.5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B8CE]/25 bg-[#F5B8CE]/12 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F7C7D8] uppercase">
                  <Sparkles className="h-3 w-3" />
                  {copy.step2.eyebrow}
                </span>
                <h2 className="font-serif text-[32px] font-medium tracking-[-0.015em] text-[#FDF4F7] sm:text-[36px]">
                  {copy.step2.headline}
                </h2>
                <p className="mx-auto max-w-[310px] text-[14px] leading-relaxed text-[#D8C2CB]">
                  {copy.step2.subline}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="blown-header"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.6,
                  delay: 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="space-y-2 pb-2"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D46A8E]/25 bg-white/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#B44F72] uppercase">
                  <Sparkles className="h-3 w-3" />
                  GỬI ĐIỀU ƯỚC
                </span>
                <h2 className="font-serif text-[32px] font-medium tracking-[-0.015em] text-[#2B1D24] sm:text-[36px]">
                  {copy.step2.wishSentTitle}
                </h2>
                <p className="text-[14px] text-[#745E69]">
                  {copy.step2.wishSentSub}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vùng tương tác bánh sinh nhật tối giản tông hồng phấn */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Chạm hoặc vuốt để thổi tắt nến sinh nhật"
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isBlownOut) {
              e.preventDefault();
              extinguishCandle(1);
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="no-callout group relative mx-auto mt-4 flex h-[288px] w-[280px] flex-col items-center justify-end cursor-pointer select-none focus-visible:outline-none"
        >
          {/* Hào quang ánh nến ấm pha ánh hồng dịu — thu nhỏ và tắt dịu khi nến tắt */}
          <motion.div
            aria-hidden="true"
            animate={
              isBlownOut
                ? { opacity: 0, scale: 0.55 }
                : { opacity: [0.56, 0.8, 0.62, 0.78], scale: [1, 1.05, 0.98, 1.03] }
            }
            transition={
              isBlownOut
                ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
            }
            className="pointer-events-none absolute top-4 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full blur-[46px]"
            style={{
              background:
                "radial-gradient(circle, rgba(255,212,158,0.58) 0%, rgba(242,150,182,0.28) 55%, rgba(0,0,0,0) 75%)",
            }}
          />

          {/* Khung bánh kem & ngọn lửa khớp trục tâm tuyệt đối (x = 130px, đỉnh bấc y = 95px) */}
          <div className="relative h-[270px] w-[260px]">
            {/* Vệt gió nhẹ lướt ngang qua ngọn nến khi vừa thổi tắt */}
            <AnimatePresence>
              {isBlownOut && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 120"
                  className="pointer-events-none absolute top-[20px] left-0 z-20 h-[120px] w-[260px] overflow-visible"
                  fill="none"
                  style={{
                    transform: blowDirection === -1 ? "scaleX(-1)" : undefined,
                  }}
                >
                  <motion.path
                    d="M66 64 C94 56, 126 56, 158 64 C174 68, 188 64, 196 56"
                    stroke="#FDE6EE"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: [0, 0.75, 1],
                      opacity: [0, 0.65, 0],
                      x: [0, 14],
                    }}
                    transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M82 78 C110 73, 138 74, 168 79 C180 81, 190 78, 198 72"
                    stroke="#F6C8D8"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: [0, 0.7, 1],
                      opacity: [0, 0.5, 0],
                      x: [0, 18],
                    }}
                    transition={{
                      duration: 0.56,
                      delay: 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </svg>
              )}
            </AnimatePresence>

            {/* Lớp ngoài của ngọn lửa: nhận lực gió/vuốt từ MotionValue + hiệu ứng nghiêng tắt phụt */}
            <AnimatePresence>
              {!isBlownOut && (
                <motion.div
                  aria-hidden="true"
                  style={{
                    left: "50%",
                    marginLeft: -22,
                    top: 43,
                    transformOrigin: "50% 100%",
                    skewX: flameSkewX,
                    rotate: flameRotate,
                    scaleX: flameScaleX,
                    scaleY: flameScaleY,
                  }}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{
                    skewX: blowDirection * 42,
                    rotate: blowDirection * 22,
                    x: blowDirection * 12,
                    scaleX: 0.38,
                    scaleY: 0.14,
                    opacity: 0,
                    transition: {
                      duration: 0.3,
                      ease: [0.32, 0, 0.67, 0],
                    },
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute z-10 h-[54px] w-[44px] will-change-transform"
                >
                  {/* Lớp trong của ngọn lửa: nhịp cháy lung linh tự nhiên liên tục không bao giờ bị reset */}
                  <motion.div
                    style={{ transformOrigin: "50% 100%" }}
                    animate={{
                      scaleY: [1, 1.06, 0.96, 1.035, 0.985, 1],
                      scaleX: [1, 0.97, 1.025, 0.98, 1.015, 1],
                      rotate: [0, -1.6, 1.5, -1.1, 0.9, 0],
                    }}
                    transition={{
                      duration: 2.3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="h-full w-full will-change-transform"
                  >
                    <svg
                      viewBox="0 0 44 54"
                      className="h-full w-full overflow-visible"
                      fill="none"
                    >
                      <defs>
                        <linearGradient
                          id="flameOuter"
                          x1="0.5"
                          y1="0"
                          x2="0.5"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#FFF6CC" />
                          <stop offset="48%" stopColor="#F8B46D" />
                          <stop
                            offset="100%"
                            stopColor="#E47A6A"
                            stopOpacity="0.92"
                          />
                        </linearGradient>
                        <linearGradient
                          id="flameInner"
                          x1="0.5"
                          y1="0"
                          x2="0.5"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#FFFFFF" />
                          <stop offset="70%" stopColor="#FFE8B0" />
                          <stop
                            offset="100%"
                            stopColor="#F9BC7A"
                            stopOpacity="0.4"
                          />
                        </linearGradient>
                      </defs>
                      <ellipse
                        cx="22"
                        cy="32"
                        rx="17"
                        ry="21"
                        fill="#FAD08E"
                        opacity="0.24"
                      />
                      <path
                        d="M22 4 C31 18, 35 29, 33 39 C31 47, 27 52, 22 52 C17 52, 13 47, 11 39 C9 29, 13 18, 22 4 Z"
                        fill="url(#flameOuter)"
                      />
                      <path
                        d="M22 19 C27 28, 28 35, 27 42 C26 47, 24 50, 22 50 C20 50, 18 47, 17 42 C16 35, 17 28, 22 19 Z"
                        fill="url(#flameInner)"
                      />
                    </svg>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SVG bánh sinh nhật phong cách patisserie hồng phấn + thân nến + tàn đỏ + 3 làn khói mềm */}
            <svg
              viewBox="0 0 260 270"
              className="relative h-[270px] w-[260px] overflow-visible"
              fill="none"
            >
              <defs>
                <linearGradient id="cakeBody" x1="0" y1="0" x2="1" y2="0.8">
                  <stop offset="0%" stopColor="#FFF0F5" />
                  <stop offset="55%" stopColor="#F8D8E4" />
                  <stop offset="100%" stopColor="#EBC2D2" />
                </linearGradient>
                <linearGradient id="cakeFrosting" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDFE" />
                  <stop offset="100%" stopColor="#FCE9F0" />
                </linearGradient>
                <linearGradient id="candleBody" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFF9FB" />
                  <stop offset="55%" stopColor="#FBE6EE" />
                  <stop offset="100%" stopColor="#EBC6D5" />
                </linearGradient>
                <linearGradient id="plateGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#E5CCD6" />
                  <stop offset="50%" stopColor="#FDF4F7" />
                  <stop offset="100%" stopColor="#DEC0CC" />
                </linearGradient>
                <filter id="smokeSoftBlur" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="1.4" />
                </filter>
              </defs>

              {/* Tàn lửa đỏ ấm & 3 làn khói mảnh uốn lượn bay lên mượt mà khi nến vừa tắt */}
              <AnimatePresence>
                {isBlownOut && (
                  <g>
                    {/* Làn khói chính uốn lượn nhẹ */}
                    <motion.path
                      d="M130 95 C124 80, 138 66, 128 49 C121 37, 134 22, 127 6"
                      stroke="#A98F9B"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      filter="url(#smokeSoftBlur)"
                      initial={{ pathLength: 0, opacity: 0, y: 4 }}
                      animate={{
                        pathLength: [0, 0.82, 1],
                        opacity: [0, 0.72, 0.4, 0],
                        y: [4, -10, -28],
                        x: [0, blowDirection * 4, blowDirection * 9],
                      }}
                      transition={{
                        duration: 1.7,
                        delay: 0.14,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                    {/* Làn khói phụ bay bổng */}
                    <motion.path
                      d="M131 94 C139 78, 126 62, 136 44 C142 32, 133 18, 141 4"
                      stroke="#C6B0BA"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      filter="url(#smokeSoftBlur)"
                      initial={{ pathLength: 0, opacity: 0, y: 2 }}
                      animate={{
                        pathLength: [0, 0.78, 1],
                        opacity: [0, 0.58, 0.3, 0],
                        y: [2, -14, -34],
                        x: [0, blowDirection * 6, blowDirection * 12],
                      }}
                      transition={{
                        duration: 1.85,
                        delay: 0.22,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                    {/* Làn khói tơ siêu mảnh */}
                    <motion.path
                      d="M129 94 C122 83, 132 70, 124 55 C119 45, 127 32, 122 18"
                      stroke="#D8C5CE"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0, y: 2 }}
                      animate={{
                        pathLength: [0, 0.85, 1],
                        opacity: [0, 0.45, 0],
                        y: [2, -20],
                      }}
                      transition={{
                        duration: 1.55,
                        delay: 0.28,
                        ease: "easeOut",
                      }}
                    />
                    {/* Đốm tàn lửa đỏ ấm trên đầu bấc nến dịu dần rồi tắt */}
                    <motion.circle
                      cx="130"
                      cy="95"
                      r="3"
                      fill="#F08A6C"
                      initial={{ opacity: 0.95, scale: 1.15 }}
                      animate={{ opacity: [0.95, 0.75, 0], scale: [1.15, 0.9, 0.3] }}
                      transition={{ duration: 0.85, delay: 0.08, ease: "easeOut" }}
                    />
                  </g>
                )}
              </AnimatePresence>

              {/* Bấc nến */}
              <path
                d="M130 95 L130 105"
                stroke="#4B343E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Thân nến tối giản sọc hồng thạch anh mảnh */}
              <rect
                x="123"
                y="104"
                width="14"
                height="48"
                rx="4"
                fill="url(#candleBody)"
              />
              <path
                d="M123 116 L137 111 M123 128 L137 123 M123 140 L137 135"
                stroke="#D97899"
                strokeWidth="1.5"
                opacity="0.6"
              />

              {/* Mặt kem trên cùng của bánh */}
              <ellipse cx="130" cy="154" rx="66" ry="16" fill="#FFF7FA" />

              {/* Thân bánh sinh nhật kem dâu pastel tối giản */}
              <path
                d="M64 154 L64 214 C64 226, 94 234, 130 234 C166 234, 196 226, 196 214 L196 154 Z"
                fill="url(#cakeBody)"
              />

              {/* Dải kem chảy mềm mại kiểu bánh boutique */}
              <path
                d="M64 154 C64 166, 94 172, 130 172 C166 172, 196 166, 196 154 L196 167 C191 174, 185 182, 179 178 C173 174, 170 166, 163 171 C156 176, 154 189, 146 187 C138 185, 138 172, 130 173 C122 174, 121 186, 113 185 C105 184, 104 173, 97 171 C90 169, 86 181, 79 180 C72 179, 68 171, 64 167 Z"
                fill="url(#cakeFrosting)"
              />

              {/* Điểm nhấn trang trí ngọc trai hồng phấn & champagne siêu tối giản */}
              <circle cx="94" cy="158" r="2.8" fill="#E285A4" />
              <circle cx="114" cy="162" r="2.4" fill="#F2B4C8" />
              <circle cx="147" cy="162" r="2.4" fill="#E8C59B" />
              <circle cx="166" cy="158" r="2.8" fill="#E285A4" />

              {/* Đường viền nhẹ thân bánh */}
              <path
                d="M64 202 C82 211, 108 214, 130 214 C152 214, 178 211, 196 202"
                stroke="#E6BCCB"
                strokeWidth="1.4"
                opacity="0.7"
              />

              {/* Đĩa gốm tối giản ánh hồng sứ */}
              <ellipse
                cx="130"
                cy="235"
                rx="92"
                ry="16"
                fill="url(#plateGrad)"
              />
              <ellipse
                cx="130"
                cy="233"
                rx="74"
                ry="10"
                fill="#F7E8EE"
                opacity="0.75"
              />
              {/* Bóng mềm dưới đĩa chuyển sắc dịu */}
              <motion.ellipse
                cx="130"
                cy="251"
                rx="74"
                ry="7"
                animate={{
                  fill: isBlownOut
                    ? "rgba(138, 62, 92, 0.11)"
                    : "rgba(0, 0, 0, 0.44)",
                }}
                transition={{ duration: 0.7 }}
              />
            </svg>
          </div>
        </div>

        {/* Khu vực điều khiển tương tác — giữ cố định không gian để bánh kem không giật lên/xuống */}
        <motion.div
          animate={{
            opacity: isBlownOut ? 0 : 1,
            y: isBlownOut ? 8 : 0,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`mt-5 flex min-h-[118px] flex-col items-center justify-start gap-3.5 ${
            isBlownOut ? "pointer-events-none" : ""
          }`}
        >
          {/* Thanh đo hơi thổi chạy hoàn toàn trên GPU bằng scaleX */}
          {(micState === "calibrating" || micState === "listening") && (
            <div className="w-56 space-y-1.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  style={{ scaleX: smoothMeter, transformOrigin: "0% 50%" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#E27A9E] via-[#F2A6C0] to-[#FDE4ED] will-change-transform"
                />
              </div>
              <p className="text-[12px] text-[#F4D3DF]">
                {micState === "calibrating"
                  ? "Đang ổn định âm thanh..."
                  : copy.step2.micButtonListening}
              </p>
            </div>
          )}

          {/* Hàng nút thao tác nhanh */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => extinguishCandle(1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#FDEFF4] px-5 py-2.5 text-[13px] font-semibold text-[#2B1D24] shadow-[0_10px_28px_-8px_rgba(248,186,209,0.45)] transition hover:bg-white active:scale-95 cursor-pointer"
            >
              <Wind className="h-4 w-4 text-[#C95C82]" />
              {copy.step2.tapHint}
            </button>

            {micState !== "listening" && micState !== "calibrating" && (
              <button
                type="button"
                onClick={enableMicrophone}
                disabled={micState === "requesting"}
                className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[#F5DCE6] transition hover:border-[#F8CFE0]/35 hover:text-white active:scale-95 cursor-pointer disabled:opacity-60"
              >
                {micNotice ? (
                  <MicOff className="h-3.5 w-3.5 text-[#F19BB8]" />
                ) : (
                  <Mic className="h-3.5 w-3.5 text-[#F5B0C8]" />
                )}
                {micState === "requesting"
                  ? "Đang xin quyền thu âm..."
                  : copy.step2.micButtonEnable}
              </button>
            )}
          </div>

          {micNotice && (
            <p className="max-w-[330px] text-[12px] leading-relaxed text-[#E3BDCB]">
              {micNotice}
            </p>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
