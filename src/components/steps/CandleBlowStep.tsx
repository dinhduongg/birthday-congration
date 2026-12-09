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

export function CandleBlowStep({
  onCandleBlownOut,
  onComplete,
}: CandleBlowStepProps) {
  const [isBlownOut, setIsBlownOut] = useState(false);
  const [micState, setMicState] = useState<
    "idle" | "listening" | "unavailable"
  >("idle");
  const [breathIntensity, setBreathIntensity] = useState(0);
  const [swipeTilt, setSwipeTilt] = useState(0);

  const blownRef = useRef(false);
  const pointerStartXRef = useRef<number | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);
  const sustainedBlowFramesRef = useRef(0);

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

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([15, 25, 20]);
      } catch {
        // Ignore
      }
    }

    // Chuyển nền sang tông lễ hội ấm áp & bắn pháo giấy pastel/vàng kim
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
    if (blownRef.current || micState === "listening") return;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicState("unavailable");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        stopMicrophone();
        setMicState("unavailable");
        return;
      }

      const audioCtx = new AudioCtx();
      micCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      setMicState("listening");
      sustainedBlowFramesRef.current = 0;

      const sampleAudio = () => {
        if (blownRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const normalized = (timeData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / timeData.length);
        // Ánh xạ cường độ hơi thổi về khoảng 0..1
        const level = Math.min(1, rms * 5.2);
        setBreathIntensity(level);

        if (rms > 0.115) {
          sustainedBlowFramesRef.current += 1;
        } else {
          sustainedBlowFramesRef.current = Math.max(
            0,
            sustainedBlowFramesRef.current - 1
          );
        }

        // Giữ luồng hơi thổi ổn định khoảng ~180ms thì tắt nến
        if (sustainedBlowFramesRef.current >= 10) {
          extinguishCandle();
          return;
        }

        micRafRef.current = window.requestAnimationFrame(sampleAudio);
      };

      micRafRef.current = window.requestAnimationFrame(sampleAudio);
    } catch {
      stopMicrophone();
      setMicState("unavailable");
    }
  };

  // Xử lý chạm hoặc vuốt ngang qua ngọn lửa (dự phòng mượt mà)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current) return;
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blownRef.current || pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    const clamped = Math.max(-28, Math.min(28, dx * 0.65));
    setSwipeTilt(clamped);

    if (Math.abs(dx) >= 34) {
      pointerStartXRef.current = null;
      extinguishCandle();
    }
  };

  const handlePointerUp = () => {
    pointerStartXRef.current = null;
    setSwipeTilt(0);
  };

  const flameSkew = swipeTilt + breathIntensity * 18;
  const { copy } = birthdayConfig;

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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D7AA]/20 bg-[#F3D7AA]/10 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F1D2A2] uppercase">
                <Sparkles className="h-3 w-3" />
                {copy.step2.eyebrow}
              </span>
              <h2 className="font-serif text-[32px] font-medium tracking-[-0.015em] text-[#FAF5EE] sm:text-[36px]">
                {copy.step2.headline}
              </h2>
              <p className="mx-auto max-w-[310px] text-[14px] leading-relaxed text-[#C9BEB4]">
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C58F56]/25 bg-white/75 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#9E6E3B] uppercase">
                <Sparkles className="h-3 w-3" />
                MAKE A WISH
              </span>
              <h2 className="font-serif text-[32px] font-medium tracking-[-0.015em] text-[#241F1C] sm:text-[36px]">
                {copy.step2.wishSentTitle}
              </h2>
              <p className="text-[14px] text-[#6D625A]">
                {copy.step2.wishSentSub}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vùng tương tác bánh sinh nhật tối giản (chạm hoặc vuốt đều tắt được nến) */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Chạm hoặc vuốt để thổi tắt nến sinh nhật"
          onClick={() => {
            if (!isBlownOut) extinguishCandle();
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isBlownOut) {
              e.preventDefault();
              extinguishCandle();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="no-callout group relative mx-auto mt-6 flex h-[288px] w-[280px] flex-col items-center justify-end cursor-pointer select-none focus-visible:outline-none"
        >
          {/* Hào quang ánh nến lan trên không gian tối */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isBlownOut ? 0 : [0.55, 0.78, 0.62, 0.8],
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
                "radial-gradient(circle, rgba(255,213,132,0.58) 0%, rgba(235,147,76,0.22) 55%, rgba(0,0,0,0) 75%)",
            }}
          />

          {/* SVG bánh sinh nhật phong cách patisserie tối giản + ngọn nến + làn khói */}
          <svg
            viewBox="0 0 260 270"
            className="relative h-[268px] w-[260px] overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient id="flameOuter" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#FFF4C2" />
                <stop offset="45%" stopColor="#F6B45B" />
                <stop offset="100%" stopColor="#DF7A3B" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="flameInner" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#FFE69D" />
                <stop offset="100%" stopColor="#F7BA63" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="cakeBody" x1="0" y1="0" x2="1" y2="0.8">
                <stop offset="0%" stopColor="#FCF5EA" />
                <stop offset="55%" stopColor="#F4E6D3" />
                <stop offset="100%" stopColor="#E6D2BA" />
              </linearGradient>
              <linearGradient id="cakeFrosting" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#F5E9D9" />
              </linearGradient>
              <linearGradient id="candleBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FBF6EE" />
                <stop offset="55%" stopColor="#F3E5D0" />
                <stop offset="100%" stopColor="#DFC6A3" />
              </linearGradient>
              <linearGradient id="plateGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#DED1C1" />
                <stop offset="50%" stopColor="#F7F1E8" />
                <stop offset="100%" stopColor="#D4C4B0" />
              </linearGradient>
            </defs>

            {/* Làn khói mảnh bay lên khi nến vừa tắt */}
            <AnimatePresence>
              {isBlownOut && (
                <g>
                  <motion.path
                    d="M130 96 C125 80, 138 66, 128 48 C122 36, 132 24, 126 12"
                    stroke="#A39890"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.75, y: 6 }}
                    animate={{ pathLength: 1, opacity: 0, y: -22 }}
                    transition={{ duration: 1.45, ease: "easeOut" }}
                  />
                  <motion.path
                    d="M132 94 C140 78, 126 62, 136 44 C141 34, 134 22, 140 12"
                    stroke="#C0B5AC"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.6, y: 4 }}
                    animate={{ pathLength: 1, opacity: 0, y: -28 }}
                    transition={{ duration: 1.6, delay: 0.08, ease: "easeOut" }}
                  />
                  <motion.circle
                    cx="130"
                    cy="95"
                    r="2.5"
                    fill="#E6A15C"
                    initial={{ opacity: 0.9, scale: 1 }}
                    animate={{ opacity: 0, scale: 0.3 }}
                    transition={{ duration: 0.7 }}
                  />
                </g>
              )}
            </AnimatePresence>

            {/* Ngọn lửa lung linh nhiều lớp */}
            <AnimatePresence>
              {!isBlownOut && (
                <motion.g
                  style={{ originX: "130px", originY: "96px" }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{
                    opacity: 1,
                    scaleX: 1 - breathIntensity * 0.22,
                    scaleY: [
                      1 - breathIntensity * 0.18,
                      1.07 - breathIntensity * 0.15,
                      0.96 - breathIntensity * 0.18,
                      1.04 - breathIntensity * 0.14,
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
                >
                  {/* Quầng sáng gần ngọn lửa */}
                  <ellipse
                    cx="130"
                    cy="76"
                    rx="18"
                    ry="24"
                    fill="#F9C977"
                    opacity="0.22"
                  />
                  {/* Ngọn lửa ngoài */}
                  <path
                    d="M130 48 C139 62, 143 73, 141 83 C139 91, 135 96, 130 96 C125 96, 121 91, 119 83 C117 73, 121 62, 130 48 Z"
                    fill="url(#flameOuter)"
                  />
                  {/* Lõi lửa sáng trắng vàng */}
                  <path
                    d="M130 63 C135 72, 136 79, 135 86 C134 91, 132 94, 130 94 C128 94, 126 91, 125 86 C124 79, 125 72, 130 63 Z"
                    fill="url(#flameInner)"
                  />
                </motion.g>
              )}
            </AnimatePresence>

            {/* Bấc nến */}
            <path
              d="M130 95 L130 105"
              stroke="#443832"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Thân nến tối giản có vân sọc vàng mảnh */}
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
              stroke="#C99A63"
              strokeWidth="1.5"
              opacity="0.55"
            />

            {/* Mặt kem trên cùng của bánh */}
            <ellipse
              cx="130"
              cy="154"
              rx="66"
              ry="16"
              fill="#FBF5EC"
            />

            {/* Thân bánh sinh nhật phong cách bánh kem tối giản */}
            <path
              d="M64 154 L64 214 C64 226, 94 234, 130 234 C166 234, 196 226, 196 214 L196 154 Z"
              fill="url(#cakeBody)"
            />

            {/* Dải kem chảy mềm mại kiểu bánh boutique */}
            <path
              d="M64 154 C64 166, 94 172, 130 172 C166 172, 196 166, 196 154 L196 167 C191 174, 185 182, 179 178 C173 174, 170 166, 163 171 C156 176, 154 189, 146 187 C138 185, 138 172, 130 173 C122 174, 121 186, 113 185 C105 184, 104 173, 97 171 C90 169, 86 181, 79 180 C72 179, 68 171, 64 167 Z"
              fill="url(#cakeFrosting)"
            />

            {/* Điểm nhấn trang trí ngọc trai vàng champagne siêu tối giản */}
            <circle cx="94" cy="158" r="2.8" fill="#DFB977" />
            <circle cx="114" cy="162" r="2.4" fill="#E8B89E" />
            <circle cx="147" cy="162" r="2.4" fill="#E8B89E" />
            <circle cx="166" cy="158" r="2.8" fill="#DFB977" />

            {/* Đường viền nhẹ thân bánh */}
            <path
              d="M64 202 C82 211, 108 214, 130 214 C152 214, 178 211, 196 202"
              stroke="#DFCBB3"
              strokeWidth="1.4"
              opacity="0.65"
            />

            {/* Đĩa gốm tối giản */}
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
              fill="#EFE6DA"
              opacity="0.7"
            />
            {/* Bóng mềm dưới đĩa */}
            <ellipse
              cx="130"
              cy="251"
              rx="74"
              ry="7"
              fill={isBlownOut ? "rgba(70,50,30,0.10)" : "rgba(0,0,0,0.42)"}
            />
          </svg>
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
              {/* Thanh đo cường độ hơi thổi khi micro đang lắng nghe */}
              {micState === "listening" && (
                <div className="w-48 space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#E6B87A] to-[#F7DEC0]"
                      animate={{ width: `${Math.max(8, breathIntensity * 100)}%` }}
                      transition={{ duration: 0.08 }}
                    />
                  </div>
                  <p className="text-[12px] text-[#E9D4BA]">
                    {copy.step2.micButtonListening}
                  </p>
                </div>
              )}

              {/* Hàng nút thao tác nhanh */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={extinguishCandle}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F6EFE6] px-5 py-2.5 text-[13px] font-semibold text-[#1E1A18] shadow-[0_10px_28px_-8px_rgba(246,239,230,0.4)] transition hover:bg-white active:scale-95 cursor-pointer"
                >
                  <Wind className="h-4 w-4 text-[#B77F45]" />
                  {copy.step2.tapHint}
                </button>

                {micState !== "listening" && (
                  <button
                    type="button"
                    onClick={enableMicrophone}
                    className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[#EBDCD0] transition hover:border-[#F5EFE6]/30 hover:text-white active:scale-95 cursor-pointer"
                  >
                    {micState === "unavailable" ? (
                      <MicOff className="h-3.5 w-3.5 text-[#D89B8B]" />
                    ) : (
                      <Mic className="h-3.5 w-3.5 text-[#E8C184]" />
                    )}
                    {copy.step2.micButtonEnable}
                  </button>
                )}
              </div>

              {micState === "unavailable" && (
                <p className="text-[12px] text-[#C8B2A6]">
                  {copy.step2.micUnsupported}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
