"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Gift, RefreshCw, Sparkles } from "lucide-react";
import { birthdayConfig, type GachaPrize } from "@/config/birthday";
import { fireGachaRevealConfetti } from "@/lib/confetti";

const ACCENT_STYLES: Record<
  GachaPrize["accent"],
  { pill: string; border: string; glow: string }
> = {
  gold: {
    pill: "bg-[#FBF2E1] text-[#9A6A34] border-[#E8CFA1]",
    border: "border-[#E8D4B4]",
    glow: "rgba(223, 185, 119, 0.28)",
  },
  peach: {
    pill: "bg-[#FCEFE8] text-[#A26142] border-[#EFC9B4]",
    border: "border-[#ECCBB8]",
    glow: "rgba(240, 191, 164, 0.3)",
  },
  sage: {
    pill: "bg-[#EDF4F0] text-[#4C6E5B] border-[#C9DDD1]",
    border: "border-[#C9DDD1]",
    glow: "rgba(197, 214, 204, 0.34)",
  },
  blush: {
    pill: "bg-[#FAF0EF] text-[#985A5A] border-[#E8C5C3]",
    border: "border-[#E7C7C5]",
    glow: "rgba(227, 177, 177, 0.28)",
  },
};

export function BentoGachaCard() {
  const { gacha } = birthdayConfig;
  const prizes = gacha.prizes;

  const [phase, setPhase] = useState<"idle" | "spinning" | "revealed">("idle");
  const [displayIndex, setDisplayIndex] = useState(0);
  const [selectedPrize, setSelectedPrize] = useState<GachaPrize | null>(null);

  const timersRef = useRef<number[]>([]);
  const lastPrizeIdRef = useRef<string | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleSpin = () => {
    if (phase === "spinning" || prizes.length === 0) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPhase("spinning");

    // Chọn ngẫu nhiên 1 món quà (tránh trùng món ngay trước đó nếu quay lại)
    const candidates =
      prizes.length > 1 && lastPrizeIdRef.current
        ? prizes.filter((p) => p.id !== lastPrizeIdRef.current)
        : prizes;
    const winner = candidates[Math.floor(Math.random() * candidates.length)];
    const winnerIdx = prizes.findIndex((p) => p.id === winner.id);

    // Nhịp quay chậm dần tạo cảm giác hồi hộp nhẹ nhàng
    const stepDelays = [70, 75, 85, 100, 120, 145, 180, 225, 280];
    let elapsed = 0;

    stepDelays.forEach((delay, step) => {
      elapsed += delay;
      const timerId = window.setTimeout(() => {
        setDisplayIndex((prev) => (prev + 1) % prizes.length);

        if (step === stepDelays.length - 1) {
          const finishTimer = window.setTimeout(() => {
            setDisplayIndex(winnerIdx >= 0 ? winnerIdx : 0);
            setSelectedPrize(winner);
            lastPrizeIdRef.current = winner.id;
            setPhase("revealed");

            // Bắn pháo giấy nhẹ ngay tại vị trí thẻ Gacha
            let originX = 0.5;
            let originY = 0.65;
            if (cardRef.current && typeof window !== "undefined") {
              const rect = cardRef.current.getBoundingClientRect();
              originX = (rect.left + rect.width / 2) / window.innerWidth;
              originY = (rect.top + rect.height / 2) / window.innerHeight;
            }
            fireGachaRevealConfetti(originX, originY);
          }, 240);
          timersRef.current.push(finishTimer);
        }
      }, elapsed);

      timersRef.current.push(timerId);
    });
  };

  const currentAccent = selectedPrize
    ? ACCENT_STYLES[selectedPrize.accent]
    : ACCENT_STYLES.gold;

  return (
    <motion.article
      ref={cardRef}
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className="glass-card relative overflow-hidden rounded-[28px] p-6 sm:p-8 md:col-span-6 flex flex-col justify-between"
    >
      {/* Quầng sáng nền đổi nhẹ theo màu quẻ rút trúng */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-12 h-52 w-52 rounded-full blur-[64px] transition-colors duration-700"
        style={{ backgroundColor: currentAccent.glow }}
      />

      {/* Phần đầu thẻ Gacha */}
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#9A8C81] uppercase">
            <Gift className="h-3.5 w-3.5 text-[#C58F56]" />
            {gacha.badge}
          </span>
          <span className="font-mono text-[10px] text-[#A2958B]">
            {prizes.length} QUÀ TẶNG
          </span>
        </div>

        <h2 className="mt-1.5 font-serif text-[25px] font-medium tracking-[-0.015em] text-[#221D1A] sm:text-[28px]">
          {gacha.title}
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#6E635B]">
          {gacha.subtitle}
        </p>
      </div>

      {/* Sân khấu rút quẻ tương tác */}
      <div className="relative mt-5">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div
              key="gacha-idle"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl border border-dashed border-[#DFD2C2] bg-[#FAF6F0]/80 p-5 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-[0_8px_20px_-8px_rgba(68,46,24,0.18)]">
                <Sparkles className="h-5 w-5 text-[#C58F56]" />
              </div>
              <p className="mt-3 text-[13.5px] font-medium text-[#544A43]">
                Một tấm voucher bí mật đang đợi bạn mở
              </p>
              <button
                type="button"
                onClick={handleSpin}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#231F1D] px-5 py-3 text-[13.5px] font-semibold text-[#FAF7F2] shadow-[0_12px_26px_-10px_rgba(35,31,29,0.45)] transition hover:bg-[#332D2A] active:scale-[0.98] cursor-pointer sm:w-auto"
              >
                <Sparkles className="h-4 w-4 text-[#E6C27A]" />
                {gacha.spinButtonLabel}
              </button>
            </motion.div>
          )}

          {phase === "spinning" && (
            <motion.div
              key="gacha-spinning"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-[#E5D5C0] bg-white/85 p-5 text-center shadow-inner"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#A27441] uppercase">
                <RefreshCw className="h-3 w-3 animate-spin" />
                {gacha.spinningLabel}
              </span>
              <div className="mt-3 flex min-h-[68px] items-center justify-center overflow-hidden">
                <motion.p
                  key={displayIndex}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.12 }}
                  className="font-serif text-[19px] font-medium text-[#2A2522]"
                >
                  {prizes[displayIndex]?.title}
                </motion.p>
              </div>
            </motion.div>
          )}

          {phase === "revealed" && selectedPrize && (
            <motion.div
              key={`gacha-revealed-${selectedPrize.id}`}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className={`relative overflow-hidden rounded-2xl border ${currentAccent.border} bg-white/90 p-5 shadow-[0_14px_34px_-16px_rgba(68,46,24,0.18)]`}
            >
              {/* Rãnh vé nhỏ hai bên phiếu quà */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 -left-2.5 h-5 w-5 -translate-y-1/2 rounded-full bg-[#F7F1E9]"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 -right-2.5 h-5 w-5 -translate-y-1/2 rounded-full bg-[#F7F1E9]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] ${currentAccent.pill}`}
                >
                  {selectedPrize.tag}
                </span>
                <span className="font-mono text-[10px] text-[#9A8E84]">
                  VOUCHER HỢP LỆ
                </span>
              </div>

              <h3 className="mt-3 font-serif text-[21px] leading-snug font-semibold text-[#221D1A]">
                {selectedPrize.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#5D544D]">
                {selectedPrize.description}
              </p>

              <p className="mt-3 font-mono text-[11px] text-[#8F8277]">
                {selectedPrize.validity}
              </p>

              {/* Nhãn nhắc "Chụp màn hình để đổi quà" + nút quay lại nhẹ nhàng */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-dashed border-[#E4D9CB] pt-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#241F1C] px-3 py-1.5 text-[11.5px] font-medium text-[#FAF5EE]">
                  <Camera className="h-3.5 w-3.5 text-[#E6C27A]" />
                  {gacha.redeemHint}
                </span>

                {gacha.allowRedraw && (
                  <button
                    type="button"
                    onClick={handleSpin}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-[#7A6C61] transition hover:bg-[#F5EFE7] hover:text-[#231F1D] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {gacha.redrawButtonLabel}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
