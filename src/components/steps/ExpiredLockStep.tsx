"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";

export function ExpiredLockStep() {
  const { recipient, sender, copy, accessLock } = birthdayConfig;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
    >
      <div className="glass-card relative w-full max-w-[392px] overflow-hidden rounded-[32px]">
        {/* Ánh sáng hồng phấn mềm dọc viền trên thẻ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-65"
          style={{
            background:
              "radial-gradient(ellipse at 50% -10%, rgba(232,141,174,0.28) 0%, rgba(255,255,255,0) 70%)",
          }}
        />

        {/* Phần trên của thẻ khóa */}
        <div className="relative px-7 pt-7 pb-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#B98D9F]" />
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#836C77] uppercase">
                {copy.step1.cardLabel}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D46A8E]/25 bg-[#FDF0F5]/95 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#9E5B74]">
              <Lock className="h-2.5 w-2.5" />
              {accessLock.badge}
            </span>
          </div>

          <div className="mt-7 space-y-3">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#A28995] uppercase">
              {recipient.edition} · {recipient.passCode}
            </p>
            <h1 className="font-serif text-[28px] leading-[1.24] font-medium tracking-[-0.015em] text-[#2B1D24] sm:text-[31px]">
              {accessLock.headline}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#6E5963]">
              {accessLock.subline}
            </p>
          </div>

          {/* Thông tin hiệu lực tối giản */}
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
                {accessLock.validWindowLabel}
              </span>
              <span className="mt-0.5 block truncate text-[13px] font-medium text-[#5D4852]">
                {accessLock.validWindowValue}
              </span>
            </div>
          </div>
        </div>

        {/* Đường cắt rãnh vé đồng bộ Bước 1 */}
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

        {/* Khu vực biểu tượng niêm phong đã khóa */}
        <div className="relative flex flex-col items-center px-7 pt-6 pb-8 text-center">
          <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full border border-[#EFD3DF] bg-[#FDF2F6]">
            <span className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#2B1D24] text-[#F7C7D8] shadow-[0_12px_24px_-10px_rgba(43,29,36,0.42)]">
              <Lock className="h-6 w-6 stroke-[1.7]" />
            </span>
          </div>

          <p className="mt-4 font-serif italic text-[14.5px] text-[#8E566E]">
            {sender.signature}
          </p>
          <p className="mt-1.5 font-mono text-[11px] text-[#9E8692]">
            {accessLock.footerHint}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
