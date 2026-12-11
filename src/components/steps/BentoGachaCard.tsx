"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Gift, RefreshCw, Sparkles } from "lucide-react";
import { birthdayConfig, type GachaPrize } from "@/config/birthday";
import { parseBirthDateParts } from "@/lib/age";
import { fireGachaRevealConfetti } from "@/lib/confetti";

const ACCENT_STYLES: Record<
  GachaPrize["accent"],
  {
    pill: string;
    border: string;
    glow: string;
    ticketBg: string;
    stampAccent: string;
  }
> = {
  rose: {
    pill: "bg-[#FCECF2] text-[#B04B6F] border-[#F0C4D4]",
    border: "border-[#F0C6D6]",
    glow: "rgba(232, 141, 174, 0.34)",
    ticketBg: "from-[#FFFFFF] via-[#FFF9FB] to-[#FCECF2]",
    stampAccent: "text-[#C55B80]",
  },
  blush: {
    pill: "bg-[#FDF0F3] text-[#A8536B] border-[#F2CAD4]",
    border: "border-[#F1C8D3]",
    glow: "rgba(246, 184, 206, 0.36)",
    ticketBg: "from-[#FFFFFF] via-[#FFF9FA] to-[#FDEEF2]",
    stampAccent: "text-[#BD5B76]",
  },
  peach: {
    pill: "bg-[#FDF1EC] text-[#A65E52] border-[#F2CFC2]",
    border: "border-[#F0CDC0]",
    glow: "rgba(244, 198, 184, 0.34)",
    ticketBg: "from-[#FFFFFF] via-[#FFFBF9] to-[#FDEEE8]",
    stampAccent: "text-[#B86A5B]",
  },
  lilac: {
    pill: "bg-[#F5EEF8] text-[#7D558B] border-[#DFC9E8]",
    border: "border-[#E0CCE9]",
    glow: "rgba(222, 198, 232, 0.38)",
    ticketBg: "from-[#FFFFFF] via-[#FCF9FD] to-[#F4EBF8]",
    stampAccent: "text-[#8A5E99]",
  },
};

export function BentoGachaCard() {
  const { gacha, recipient } = birthdayConfig;
  const prizes = gacha.prizes;
  const { day, month } = parseBirthDateParts(recipient.birthDate);
  const birthdayStamp = `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}`;

  const [phase, setPhase] = useState<"idle" | "spinning" | "revealed">("idle");
  const [displayIndex, setDisplayIndex] = useState(0);
  const [selectedPrize, setSelectedPrize] = useState<GachaPrize | null>(null);
  const [spinCount, setSpinCount] = useState(0);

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
            setSpinCount((c) => c + 1);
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
    : ACCENT_STYLES.rose;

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
        className="pointer-events-none absolute -bottom-16 -right-12 h-56 w-56 rounded-full blur-[68px] transition-colors duration-700"
        style={{ backgroundColor: currentAccent.glow }}
      />

      {/* Phần đầu thẻ Gacha */}
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#9D8591] uppercase">
            <Gift className="h-3.5 w-3.5 text-[#D46A8E]" />
            {gacha.badge}
          </span>
          <span className="rounded-full border border-[#F2DCE4] bg-white/75 px-2.5 py-0.5 font-mono text-[10px] text-[#9A7E8B]">
            {prizes.length} QUÀ TẶNG
          </span>
        </div>

        <h2 className="mt-2 font-serif text-[26px] font-medium tracking-[-0.015em] text-[#2B1D24] sm:text-[28px]">
          {gacha.title}
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#745E69]">
          {gacha.subtitle}
        </p>
      </div>

      {/* Sân khấu rút quẻ tương tác — tối ưu bố cục đẹp để chụp ảnh up Story */}
      <div className="relative mt-5">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div
              key="gacha-idle"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-dashed border-[#EBCAD7] bg-linear-to-b from-white/85 to-[#FDF3F7]/90 p-6 text-center"
            >
              <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl border border-[#F5DCE6] bg-white shadow-[0_10px_24px_-10px_rgba(212,106,142,0.3)]">
                <Sparkles className="h-5 w-5 text-[#D46A8E]" />
              </div>
              <p className="mt-3.5 font-serif text-[17px] font-medium text-[#3C2933]">
                Một tấm phiếu quà bí mật đang đợi bạn mở
              </p>
              <p className="mt-1 text-[12.5px] text-[#8B737E]">
                Chạm nút bên dưới để xem nhân phẩm tuổi mới hôm nay
              </p>
              <button
                type="button"
                onClick={handleSpin}
                className="relative mt-5 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-[#D4638A] via-[#DF779B] to-[#EA92B1] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_14px_30px_-10px_rgba(212,99,138,0.62)] transition hover:brightness-[1.03] active:scale-[0.98] cursor-pointer sm:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="animate-button-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/35 to-transparent"
                />
                <Sparkles className="relative h-4 w-4" />
                <span className="relative">{gacha.spinButtonLabel}</span>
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
              className="rounded-3xl border border-[#F0CEDB] bg-linear-to-b from-white/95 to-[#FDF3F7]/90 p-6 text-center shadow-inner"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECF2] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-[#B85679] uppercase">
                <RefreshCw className="h-3 w-3 animate-spin" />
                {gacha.spinningLabel}
              </span>
              <div className="mt-4 flex min-h-19 items-center justify-center overflow-hidden">
                <motion.p
                  key={displayIndex}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.12 }}
                  className="font-serif text-[20px] font-medium text-[#2B1D24]"
                >
                  {prizes[displayIndex]?.title}
                </motion.p>
              </div>
            </motion.div>
          )}

          {phase === "revealed" && selectedPrize && (
            <motion.div
              key={`gacha-revealed-${selectedPrize.id}-${spinCount}`}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="space-y-3.5"
            >
              {/* Tấm Voucher Keepsake chuẩn thẩm mỹ chụp ảnh đăng Story */}
              <div
                className={`relative overflow-hidden rounded-3xl border ${currentAccent.border} bg-linear-to-br ${currentAccent.ticketBg} shadow-[0_18px_38px_-18px_rgba(164,74,108,0.24)]`}
              >
                {/* Khung viền mảnh sang trọng bên trong phiếu */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[19px] border border-white/80"
                />

                {/* Phần nội dung chính của phiếu quà */}
                <div className="relative px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] ${currentAccent.pill}`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {selectedPrize.tag}
                    </span>
                    <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#A28995] uppercase">
                      DÀNH CHO {recipient.name} · {birthdayStamp}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-[22px] leading-[1.3] font-semibold tracking-[-0.01em] text-[#2B1D24] sm:text-[24px]">
                    {selectedPrize.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#64505A]">
                    {selectedPrize.description}
                  </p>
                </div>

                {/* Đường rãnh xé vé tinh tế */}
                <div className="relative flex items-center px-5">
                  <span
                    aria-hidden="true"
                    className="absolute -left-2.5 h-5 w-5 rounded-full bg-[#FBEFF4] shadow-inner"
                  />
                  <div className="w-full border-t border-dashed border-[#EBCAD7]" />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2.5 h-5 w-5 rounded-full bg-[#FBEFF4] shadow-inner"
                  />
                </div>

                {/* Phần chân phiếu lưu niệm (Story Stamp + Chụp màn hình đổi quà) */}
                <div className="relative flex flex-wrap items-center justify-between gap-2.5 px-5 py-3.5 sm:px-6">
                  <div>
                    <span className="block font-mono text-[9.5px] tracking-[0.16em] text-[#A68E9A] uppercase">
                      PHIẾU QUÀ SINH NHẬT
                    </span>
                    <p
                      className={`mt-0.5 text-[11.5px] font-medium ${currentAccent.stampAccent}`}
                    >
                      {selectedPrize.validity}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2B1D24] px-3.5 py-1.5 text-[11.5px] font-medium text-[#FDF5F8] shadow-[0_6px_16px_-6px_rgba(43,29,36,0.45)]">
                    <Camera className="h-3.5 w-3.5 text-[#F6B4CB]" />
                    {gacha.redeemHint}
                  </span>
                </div>
              </div>

              {/* Nút "Thử vận may lần nữa" được highlight nổi bật & tách gọn bên dưới phiếu */}
              {gacha.allowRedraw && (
                <motion.button
                  type="button"
                  onClick={handleSpin}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-[#D4638A] via-[#DF779B] to-[#EC94B3] px-5 py-3.5 text-[13.5px] font-semibold tracking-[0.01em] text-white shadow-[0_14px_28px_-10px_rgba(212,99,138,0.62)] ring-2 ring-[#F7CEDD]/80 transition hover:shadow-[0_16px_32px_-10px_rgba(212,99,138,0.75)] cursor-pointer"
                >
                  {/* Ánh lướt nhẹ trên nút tạo điểm nhấn cao cấp */}
                  <span
                    aria-hidden="true"
                    className="animate-button-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/35 to-transparent"
                  />
                  <RefreshCw className="relative h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
                  <span className="relative">{gacha.redrawButtonLabel}</span>
                  <Sparkles className="relative h-3.5 w-3.5 opacity-90" />
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
