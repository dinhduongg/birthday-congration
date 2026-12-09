"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { BentoAgeCard } from "./BentoAgeCard";
import { BentoGachaCard } from "./BentoGachaCard";
import { BentoHeroCard } from "./BentoHeroCard";
import { BentoNoteCard } from "./BentoNoteCard";

interface BentoRevealStepProps {
  onReplay: () => void;
}

export function BentoRevealStep({ onReplay }: BentoRevealStepProps) {
  const { recipient, sender, copy } = birthdayConfig;

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-[980px] px-4 pt-20 pb-14 sm:px-6 sm:pt-24 sm:pb-20"
    >
      {/* Dải thông tin tạp chí tinh gọn trên đầu Bento Grid */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-5 flex items-center justify-between gap-3 px-1"
      >
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D46A8E]" />
          <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#856E79] uppercase">
            {recipient.passCode}
          </span>
        </div>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/60 px-3 py-1.5 text-[12px] font-medium text-[#745E69] backdrop-blur-md transition hover:bg-white/90 hover:text-[#2B1D24] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {copy.step3.replayButton}
        </button>
      </motion.header>

      {/* Lưới Bento Grid chuyển động lần lượt (Mobile 1 cột -> Desktop 12 cột bất đối xứng) */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.13,
              delayChildren: 0.08,
            },
          },
        }}
        className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5"
      >
        {/* Hàng 1: Hero Card (7 cột) + Live Age & Zodiac Card (5 cột) */}
        <BentoHeroCard />
        <BentoAgeCard />

        {/* Hàng 2: Note Card (6 cột) + Gacha Card (6 cột) */}
        <BentoNoteCard />
        <BentoGachaCard />
      </motion.div>

      {/* Chân trang tinh tế */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.6 }}
        className="mt-10 text-center"
      >
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#9D8591]">
          {sender.footerNote}
        </p>
      </motion.footer>
    </motion.main>
  );
}
