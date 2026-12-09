"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { parseBirthDateParts } from "@/lib/age";

export function BentoHeroCard() {
  const { recipient, greeting } = birthdayConfig;
  const { day, month } = parseBirthDateParts(recipient.birthDate);
  const dateBadge = `${String(day).padStart(2, "0")} · ${String(month).padStart(2, "0")}`;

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
      className="glass-card relative overflow-hidden rounded-[28px] p-6 sm:p-8 md:col-span-7 flex flex-col justify-between"
    >
      {/* Quầng sáng hồng phấn mềm & ánh lụa góc trên phải tạo độ sâu khi chụp Story */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-60 w-60 rounded-full blur-[66px]"
        style={{ backgroundColor: "rgba(242, 166, 194, 0.42)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full blur-[64px]"
        style={{ backgroundColor: "rgba(235, 210, 236, 0.38)" }}
      />
      {/* Đường viền sáng siêu mảnh kiểu thiệp in cao cấp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[7px] rounded-[22px] border border-white/60"
      />

      <div className="relative">
        {/* Hàng nhãn tạp chí trên cùng */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D46A8E]/25 bg-[#FDF0F5]/90 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[#B44F72] uppercase">
            <Sparkles className="h-3 w-3" />
            {greeting.heroEyebrow}
          </span>
          <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#99808C]">
            {dateBadge}
          </span>
        </div>

        {/* Kiểu chữ nghệ thuật nổi bật */}
        <div className="mt-6 sm:mt-8">
          <p className="font-serif italic text-[28px] leading-[1.15] text-[#B8597B] sm:text-[34px]">
            {greeting.heroPrefix}
          </p>
          <h1 className="mt-1 font-serif text-[44px] leading-[1.06] font-semibold tracking-[-0.02em] text-[#2B1D24] sm:text-[56px]">
            {recipient.name}
            <span className="text-[#D46A8E]">.</span>
          </h1>
          <p className="mt-4 max-w-[460px] text-[14.5px] leading-[1.7] text-[#66525C] sm:text-[15px]">
            {greeting.heroSubtitle}
          </p>
        </div>
      </div>

      {/* Các nhãn nhỏ chuyển động nhẹ (Floating editorial pills) */}
      <div className="relative mt-7 flex flex-wrap gap-2">
        {greeting.floatingTags.map((tag, index) => (
          <motion.span
            key={tag}
            animate={{ y: [0, index % 2 === 0 ? -3.5 : 3.5, 0] }}
            transition={{
              duration: 3.6 + index * 0.55,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.25,
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/78 px-3.5 py-1.5 text-[12px] font-medium text-[#4D3B44] shadow-[0_4px_14px_-6px_rgba(138,62,92,0.16)]"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#DF7B9E]"
            />
            {tag}
          </motion.span>
        ))}
      </div>
    </motion.article>
  );
}
