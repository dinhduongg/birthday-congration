"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Fingerprint, Sparkles } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";

interface BirthdayPassStepProps {
  onUnlock: () => void;
}

const HOLD_DURATION_MS = 1250;
const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function BirthdayPassStep({ onUnlock }: BirthdayPassStepProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const unlockedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  // Cập nhật trực tiếp DOM (vòng SVG + %) để tránh re-render thẻ kính mờ 60-120fps gây chớp đen trên mobile
  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);

  const applyProgressVisuals = useCallback((value: number) => {
    if (ringCircleRef.current) {
      ringCircleRef.current.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE * (1 - value)
      );
    }
    if (percentTextRef.current) {
      if (value > 0.04 && !unlockedRef.current) {
        percentTextRef.current.textContent = `${Math.round(value * 100)}%`;
        percentTextRef.current.style.opacity = "1";
      } else {
        percentTextRef.current.textContent = "";
        percentTextRef.current.style.opacity = "0";
      }
    }
  }, []);

  const triggerUnlock = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    holdingRef.current = false;
    progressRef.current = 1;
    applyProgressVisuals(1);
    setIsHolding(false);
    setIsUnlocked(true);

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([18, 35, 28]);
      } catch {
        // Bỏ qua nếu thiết bị không hỗ trợ rung
      }
    }

    window.setTimeout(() => {
      onUnlock();
    }, 340);
  }, [applyProgressVisuals, onUnlock]);

  const stepAnimation = useCallback(
    (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const delta = Math.min(60, timestamp - lastFrameRef.current);
      lastFrameRef.current = timestamp;

      if (holdingRef.current) {
        progressRef.current = Math.min(
          1,
          progressRef.current + delta / HOLD_DURATION_MS
        );
        applyProgressVisuals(progressRef.current);

        if (progressRef.current >= 1) {
          triggerUnlock();
          return;
        }
        rafRef.current = window.requestAnimationFrame(stepAnimation);
      } else {
        progressRef.current = Math.max(
          0,
          progressRef.current - delta / (HOLD_DURATION_MS * 0.42)
        );
        applyProgressVisuals(progressRef.current);

        if (progressRef.current > 0) {
          rafRef.current = window.requestAnimationFrame(stepAnimation);
        } else {
          lastFrameRef.current = null;
          rafRef.current = null;
        }
      }
    },
    [applyProgressVisuals, triggerUnlock]
  );

  const startHold = useCallback(() => {
    if (unlockedRef.current || holdingRef.current) return;
    holdingRef.current = true;
    setIsHolding(true);

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignore
      }
    }

    lastFrameRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  }, [stepAnimation]);

  const endHold = useCallback(() => {
    if (unlockedRef.current || !holdingRef.current) return;
    holdingRef.current = false;
    setIsHolding(false);

    if (rafRef.current === null && progressRef.current > 0) {
      lastFrameRef.current = null;
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  }, [stepAnimation]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const { recipient, copy } = birthdayConfig;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
    >
      {/* Thẻ Birthday Pass giữ lớp GPU ổn định (không scale trực tiếp lên backdrop-filter) */}
      <div className="glass-card relative w-full max-w-[392px] overflow-hidden rounded-[32px]">
        {/* Ánh sáng lướt nhẹ dọc viền trên thẻ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse at 50% -10%, rgba(232,141,174,0.3) 0%, rgba(255,255,255,0) 70%)",
          }}
        />

        {/* Phần trên của thẻ Pass */}
        <div className="relative px-7 pt-7 pb-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#D46A8E]" />
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#836C77] uppercase">
                {copy.step1.cardLabel}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D46A8E]/25 bg-[#FDF0F5]/95 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#B44F72]">
              <Sparkles className="h-2.5 w-2.5" />
              {isUnlocked ? "ĐÃ MỞ KHÓA" : copy.step1.sealStatus}
            </span>
          </div>

          {/* Tên người nhận & lời dẫn tinh tế */}
          <div className="mt-7 space-y-3">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#A28995] uppercase">
              {recipient.edition} · {recipient.passCode}
            </p>
            <h1 className="font-serif text-[29px] leading-[1.22] font-medium tracking-[-0.015em] text-[#2B1D24] sm:text-[32px]">
              {copy.step1.headline}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#6E5963]">
              {copy.step1.subline}
            </p>
          </div>

          {/* Thông tin người nhận dạng bảng tạp chí tối giản */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#F1DCE4]/85 bg-[#FDF5F8]/75 px-4 py-3">
            <div>
              <span className="block font-mono text-[10px] tracking-[0.14em] text-[#A18894] uppercase">
                Gửi đến
              </span>
              <span className="mt-0.5 block font-serif text-[17px] font-semibold text-[#2B1D24]">
                {recipient.name}
              </span>
            </div>
            <div className="border-l border-[#EED6E0] pl-3">
              <span className="block font-mono text-[10px] tracking-[0.14em] text-[#A18894] uppercase">
                Danh xưng
              </span>
              <span className="mt-0.5 block truncate text-[13px] font-medium text-[#5D4852]">
                {recipient.nickname}
              </span>
            </div>
          </div>
        </div>

        {/* Đường cắt rãnh vé (Perforated ticket divider) */}
        <div className="relative flex items-center px-6">
          <span
            aria-hidden="true"
            className="absolute -left-3 h-6 w-6 rounded-full bg-[#FBEFF4] shadow-inner"
          />
          <div className="w-full border-t border-dashed border-[#EACFD9]" />
          <span
            aria-hidden="true"
            className="absolute -right-3 h-6 w-6 rounded-full bg-[#FBEFF4] shadow-inner"
          />
        </div>

        {/* Phần tương tác: Nút "Chạm & giữ để mở quà" với vòng tròn tiến trình mượt */}
        <div className="relative flex flex-col items-center px-7 pt-6 pb-8">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore if unsupported
              }
              startHold();
            }}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onLostPointerCapture={endHold}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                endHold();
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
            aria-label={copy.step1.holdButtonIdle}
            className="no-callout group relative flex h-[112px] w-[112px] items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D46A8E] focus-visible:ring-offset-4"
          >
            {/* Vầng hào quang lan nhẹ khi đang giữ */}
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#E88DAE]/28 will-change-transform"
              animate={{
                scale: isHolding ? 1.24 : 1,
                opacity: isHolding ? 0.85 : 0,
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />

            {/* SVG vòng tròn tiến trình cập nhật trực tiếp qua DOM ref (0 re-render) */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 108 108"
              aria-hidden="true"
            >
              <circle
                cx="54"
                cy="54"
                r={RING_RADIUS}
                fill="none"
                stroke="#F2DCE4"
                strokeWidth="3.5"
              />
              <circle
                ref={ringCircleRef}
                cx="54"
                cy="54"
                r={RING_RADIUS}
                fill="none"
                stroke="url(#holdRingGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
              />
              <defs>
                <linearGradient
                  id="holdRingGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#D6688E" />
                  <stop offset="100%" stopColor="#F2A9C3" />
                </linearGradient>
              </defs>
            </svg>

            {/* Nút lõi tròn bên trong */}
            <motion.span
              animate={{
                scale: isUnlocked ? 1.06 : isHolding ? 0.92 : 1,
              }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className={`relative flex h-[78px] w-[78px] flex-col items-center justify-center rounded-full transition-colors duration-300 will-change-transform ${
                isUnlocked
                  ? "bg-[#D46A8E] text-white shadow-[0_10px_28px_-6px_rgba(212,106,142,0.62)]"
                  : isHolding
                    ? "bg-[#35202B] text-[#FCEBF1] shadow-[0_12px_28px_-8px_rgba(53,32,43,0.45)]"
                    : "bg-[#2B1D24] text-[#FDF7F9] shadow-[0_12px_26px_-10px_rgba(43,29,36,0.4)] group-hover:bg-[#3B2631]"
              }`}
            >
              <Fingerprint className="h-7 w-7 stroke-[1.6]" />
              <span
                ref={percentTextRef}
                style={{ opacity: 0 }}
                className="mt-0.5 h-[13px] font-mono text-[10px] leading-none tabular-nums text-[#F7BBD0] transition-opacity duration-150"
              />
            </motion.span>
          </button>

          {/* Nhãn hướng dẫn dưới nút */}
          <div className="mt-4 text-center">
            <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#2B1D24]">
              {isUnlocked
                ? "Sẵn sàng rồi ✨"
                : isHolding
                  ? copy.step1.holdButtonActive
                  : copy.step1.holdButtonIdle}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#9E8692]">
              {copy.step1.holdHint}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
