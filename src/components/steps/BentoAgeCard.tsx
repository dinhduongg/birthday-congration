"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Orbit } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { computeLiveAge, type LiveAgeStats } from "@/lib/age";
import { getZodiacFromBirthDate } from "@/lib/zodiac";

export function BentoAgeCard() {
  const { recipient, copy } = birthdayConfig;
  const zodiac = getZodiacFromBirthDate(recipient.birthDate);

  // Chỉ tính thời gian thực sau khi mount trên client để tuyệt đối tránh lỗi hydration
  const [stats, setStats] = useState<LiveAgeStats | null>(null);

  useEffect(() => {
    const update = () => {
      setStats(computeLiveAge(recipient.birthDate, new Date()));
    };
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [recipient.birthDate]);

  const formattedDays = stats
    ? stats.totalDays.toLocaleString("vi-VN")
    : "—";

  return (
    <motion.article
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className="glass-card relative overflow-hidden rounded-[28px] p-6 sm:p-7 md:col-span-5 flex flex-col justify-between"
    >
      {/* Hàng trên: Thẻ cung hoàng đạo + chấm live */}
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 rounded-2xl border border-[#F1DCE4] bg-[#FDF5F8]/90 px-3.5 py-2">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2B1D24] text-[16px] text-[#F7BCD1]"
          >
            {zodiac.symbol}
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-[#2B1D24]">
              {zodiac.nameVi}
            </p>
            <p className="text-[11px] text-[#8B737E]">{zodiac.vibe}</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EED6E0] bg-white/80 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-[#7F6772] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D46A8E] animate-pulse" />
          TRỰC TIẾP
        </span>
      </div>

      {/* Số ngày hiện diện trên Trái Đất */}
      <div className="mt-6">
        <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#826A75]">
          <Clock className="h-3.5 w-3.5 text-[#CF668B]" />
          <span>{copy.step3.ageCardTitle}</span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-[38px] leading-none font-semibold tracking-[-0.03em] tabular-nums text-[#2B1D24] sm:text-[42px]">
            {formattedDays}
          </span>
          <span className="text-[14px] font-medium text-[#957B87]">ngày</span>
        </div>

        {/* Bộ đếm giờ · phút · giây thời gian thực */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            {
              label: "Giờ",
              value: stats ? String(stats.hours).padStart(2, "0") : "--",
            },
            {
              label: "Phút",
              value: stats ? String(stats.minutes).padStart(2, "0") : "--",
            },
            {
              label: "Giây",
              value: stats ? String(stats.seconds).padStart(2, "0") : "--",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/95 bg-white/70 px-3 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]"
            >
              <span className="block font-mono text-[20px] font-semibold tabular-nums text-[#2D1F26]">
                {item.value}
              </span>
              <span className="mt-0.5 block text-[11px] font-medium text-[#947C88]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Chú thích số vòng quay quanh Mặt Trời */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F1DCE4]/85 pt-3.5 text-[12px] text-[#755F6A]">
        <span className="inline-flex items-center gap-1.5">
          <Orbit className="h-3.5 w-3.5 text-[#CF668B]" />
          <span>
            {copy.step3.ageCardOrbitLabel}{" "}
            <strong className="font-semibold text-[#2B1D24]">
              {stats ? stats.sunOrbits : "—"}
            </strong>
          </span>
        </span>
        <span className="font-mono text-[11px] text-[#9E8692]">
          {zodiac.dateRange}
        </span>
      </div>
    </motion.article>
  );
}
