"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  | "listening"
  | "needs-https"
  | "denied"
  | "unsupported";

export function CandleBlowStep({
  onCandleBlownOut,
  onComplete,
}: CandleBlowStepProps) {
  const [isBlownOut, setIsBlownOut] = useState(false);
  const [micState, setMicState] = useState<MicStatus>("idle");
  const [breathIntensity, setBreathIntensity] = useState(0);
  const [blowCharge, setBlowCharge] = useState(0);
  const [swipeTilt, setSwipeTilt] = useState(0);

  const blownRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);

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

  const extinguishCandle = useCallback(() => {
    if (blownRef.current) return;
    blownRef.current = true;
    stopMicrophone();
    setIsBlownOut(true);
    setBreathIntensity(0);
    setBlowCharge(1);

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([15, 25, 20]);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    onCandleBlownOut();
    fireCandleCelebrationConfetti();

    window.setTimeout(() => {
      onComplete();
    }, 1750);
  }, [onCandleBlownOut, onComplete, stopMicrophone]);

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, [stopMicrophone]);

  const enableMicrophone = async () => {
    if (blownRef.current || micState === "listening" || micState === "requesting") {
      return;
    }

    if (typeof window === "undefined" || typeof navigator === "undefined") {
      setMicState("unsupported");
      return;
    }

    // Trình duyệt mobile chặn hoàn toàn micro nếu mở qua HTTP không bảo mật (VD: http://192.168.x.x:3000)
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

    // QUAN TRỌNG (iOS Safari / Mobile Chrome):
    // Khởi tạo & resume AudioContext NGAY TRONG sự kiện chạm tay trước khi await getUserMedia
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
        // Một số thiết bị di động từ chối cấu hình constraint chi tiết -> fallback về audio: true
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

      // Đảm bảo AudioContext hoạt động trở lại sau khi hộp thoại xin quyền đóng lại
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.55;

      // QUAN TRỌNG (iOS WebKit): Nối qua GainNode = 0 tới destination để Safari không tạm dừng AnalyserNode
      const silentSink = audioCtx.createGain();
      silentSink.gain.setValueAtTime(0, audioCtx.currentTime);

      source.connect(analyser);
      analyser.connect(silentSink);
      silentSink.connect(audioCtx.destination);

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      setMicState("listening");

      let calibrationFrames = 0;
      let ambientRmsSum = 0;
      let ambientLowSum = 0;
      let ambientRms = 0.014;
      let ambientLow = 18;
      let charge = 0;

      const sampleAudio = () => {
        if (blownRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        // 1. Tính biên độ RMS
        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const normalized = (timeData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / timeData.length);

        // 2. Tính năng lượng dải tần thấp (~80Hz - 1.5kHz) — đặc trưng của luồng hơi thổi vào mic điện thoại
        const lowBins = Math.min(20, freqData.length);
        let lowSum = 0;
        for (let i = 1; i < lowBins; i++) {
          lowSum += freqData[i];
        }
        const lowAvg = lowSum / Math.max(1, lowBins - 1);

        // Hiệu chỉnh nền tiếng ồn môi trường trong ~200ms đầu tiên
        if (calibrationFrames < 12) {
          ambientRmsSum += rms;
          ambientLowSum += lowAvg;
          calibrationFrames += 1;
          if (calibrationFrames === 12) {
            ambientRms = Math.min(0.045, ambientRmsSum / 12);
            ambientLow = Math.min(48, ambientLowSum / 12);
          }
          micRafRef.current = window.requestAnimationFrame(sampleAudio);
          return;
        }

        const rmsThreshold = Math.max(0.036, ambientRms * 2.0);
        const lowThreshold = Math.max(36, ambientLow * 1.75);

        const rmsRatio = Math.max(0, (rms - ambientRms) / (rmsThreshold * 1.4));
        const lowRatio = Math.max(0, (lowAvg - ambientLow) / (lowThreshold * 1.2));
        const combinedLevel = Math.min(1, Math.max(rmsRatio, lowRatio * 0.92));

        setBreathIntensity(combinedLevel);

        const isBlowing = rms > rmsThreshold || lowAvg > lowThreshold;
        if (isBlowing) {
          // Tích lũy mượt (~0.32s thổi nhẹ ổn định là tắt nến)
          charge = Math.min(1, charge + 0.055 + combinedLevel * 0.05);
        } else {
          charge = Math.max(0, charge - 0.032);
        }
        setBlowCharge(charge);

        if (charge >= 1) {
          extinguishCandle();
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

  // Xử lý chạm & vuốt siêu nhạy trên iOS/Android (không bị xung đột touch-action vs onClick)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const clamped = Math.max(-28, Math.min(28, dx * 0.7));
    setSwipeTilt(clamped);

    if (Math.abs(dx) >= 24) {
      didSwipeRef.current = true;
      pointerStartRef.current = null;
      extinguishCandle();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current) return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    setSwipeTilt(0);

    // Chạm trực tiếp vào chiếc bánh hoặc ngọn nến để thổi tắt ngay
    if (start && !didSwipeRef.current) {
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist < 22) {
        extinguishCandle();
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    setSwipeTilt(0);
  };

  const flameSkew = swipeTilt + breathIntensity * 20;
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
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="w-full max-w-[400px]">
        {/* Dòng dẫn đầu màn hình */}
        <AnimatePresence mode="wait">
          {!isBlownOut ? (
            <motion.div
              key="prompt-header"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45 }}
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
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-2"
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

        {/* Vùng tương tác bánh sinh nhật tối giản tông hồng phấn */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Chạm hoặc vuốt để thổi tắt nến sinh nhật"
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isBlownOut) {
              e.preventDefault();
              extinguishCandle();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="no-callout group relative mx-auto mt-6 flex h-[288px] w-[280px] flex-col items-center justify-end cursor-pointer select-none focus-visible:outline-none"
        >
          {/* Hào quang ánh nến ấm pha ánh hồng dịu */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isBlownOut ? 0 : [0.58, 0.82, 0.64, 0.8],
              scale: isBlownOut ? 0.6 : [1, 1.06, 0.98, 1.04],
            }}
            transition={
              isBlownOut
                ? { duration: 0.4 }
                : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            }
            className="pointer-events-none absolute top-4 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full blur-[46px]"
            style={{
              background:
                "radial-gradient(circle, rgba(255,212,158,0.58) 0%, rgba(242,150,182,0.28) 55%, rgba(0,0,0,0) 75%)",
            }}
          />

          {/* Khung bánh kem & ngọn lửa khớp trục tâm tuyệt đối (x = 130px, đỉnh bấc y = 95px) */}
          <div className="relative h-[270px] w-[260px]">
            {/* Ngọn lửa riêng biệt căn giữa tuyệt đối ngay đỉnh bấc nến (không bị lệch tâm SVG trên mobile/Safari) */}
            <AnimatePresence>
              {!isBlownOut && (
                <motion.div
                  aria-hidden="true"
                  style={{
                    left: "50%",
                    marginLeft: -22,
                    top: 43,
                    transformOrigin: "50% 100%",
                  }}
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{
                    opacity: 1,
                    scaleX: Math.max(0.68, 1 - breathIntensity * 0.25),
                    scaleY: [
                      Math.max(0.68, 1 - breathIntensity * 0.22),
                      Math.max(0.72, 1.07 - breathIntensity * 0.18),
                      Math.max(0.65, 0.96 - breathIntensity * 0.22),
                      Math.max(0.7, 1.04 - breathIntensity * 0.16),
                    ],
                    skewX: flameSkew,
                  }}
                  exit={{ scale: 0, opacity: 0, y: -6 }}
                  transition={{
                    opacity: { duration: 0.3 },
                    scaleY: {
                      duration: 1.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                    skewX: { type: "spring", stiffness: 260, damping: 18 },
                  }}
                  className="pointer-events-none absolute z-10 h-[54px] w-[44px]"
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
                    {/* Quầng sáng quanh ngọn lửa */}
                    <ellipse
                      cx="22"
                      cy="32"
                      rx="17"
                      ry="21"
                      fill="#FAD08E"
                      opacity="0.24"
                    />
                    {/* Ngọn lửa ngoài */}
                    <path
                      d="M22 4 C31 18, 35 29, 33 39 C31 47, 27 52, 22 52 C17 52, 13 47, 11 39 C9 29, 13 18, 22 4 Z"
                      fill="url(#flameOuter)"
                    />
                    {/* Lõi lửa sáng trắng vàng */}
                    <path
                      d="M22 19 C27 28, 28 35, 27 42 C26 47, 24 50, 22 50 C20 50, 18 47, 17 42 C16 35, 17 28, 22 19 Z"
                      fill="url(#flameInner)"
                    />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SVG bánh sinh nhật phong cách patisserie hồng phấn + thân nến + làn khói */}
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
              </defs>

              {/* Làn khói mảnh bay lên khi nến vừa tắt */}
              <AnimatePresence>
                {isBlownOut && (
                  <g>
                    <motion.path
                      d="M130 96 C125 80, 138 66, 128 48 C122 36, 132 24, 126 12"
                      stroke="#B89DA9"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0.78, y: 6 }}
                      animate={{ pathLength: 1, opacity: 0, y: -22 }}
                      transition={{ duration: 1.45, ease: "easeOut" }}
                    />
                    <motion.path
                      d="M132 94 C140 78, 126 62, 136 44 C141 34, 134 22, 140 12"
                      stroke="#D2BAC4"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0.65, y: 4 }}
                      animate={{ pathLength: 1, opacity: 0, y: -28 }}
                      transition={{ duration: 1.6, delay: 0.08, ease: "easeOut" }}
                    />
                    <motion.circle
                      cx="130"
                      cy="95"
                      r="2.5"
                      fill="#E88DAE"
                      initial={{ opacity: 0.9, scale: 1 }}
                      animate={{ opacity: 0, scale: 0.3 }}
                      transition={{ duration: 0.7 }}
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
              {/* Bóng mềm dưới đĩa */}
              <ellipse
                cx="130"
                cy="251"
                rx="74"
                ry="7"
                fill={isBlownOut ? "rgba(138,62,92,0.11)" : "rgba(0,0,0,0.44)"}
              />
            </svg>
          </div>
        </div>

        {/* Khu vực điều khiển tương tác (Chạm/Vuốt + Tùy chọn Micro Web Audio) */}
        <AnimatePresence>
          {!isBlownOut && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35 }}
              className="mt-5 flex flex-col items-center gap-3.5"
            >
              {/* Thanh đo cường độ & tiến trình hơi thổi khi micro đang lắng nghe */}
              {micState === "listening" && (
                <div className="w-52 space-y-1.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#E27A9E] via-[#F2A6C0] to-[#FDE4ED]"
                      animate={{
                        width: `${Math.max(
                          10,
                          Math.max(breathIntensity * 0.75, blowCharge) * 100
                        )}%`,
                      }}
                      transition={{ duration: 0.08 }}
                    />
                  </div>
                  <p className="text-[12px] text-[#F4D3DF]">
                    {copy.step2.micButtonListening}
                  </p>
                </div>
              )}

              {/* Hàng nút thao tác nhanh */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={extinguishCandle}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FDEFF4] px-5 py-2.5 text-[13px] font-semibold text-[#2B1D24] shadow-[0_10px_28px_-8px_rgba(248,186,209,0.45)] transition hover:bg-white active:scale-95 cursor-pointer"
                >
                  <Wind className="h-4 w-4 text-[#C95C82]" />
                  {copy.step2.tapHint}
                </button>

                {micState !== "listening" && (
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
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
