"use client";

import { motion } from "framer-motion";
import { Feather } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";

export function BentoNoteCard() {
  const { greeting, sender } = birthdayConfig;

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
      className="glass-card relative overflow-hidden rounded-[28px] p-6 sm:p-8 md:col-span-6 flex flex-col justify-between"
    >
      <div>
        {/* Tiêu đề thẻ thư */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#9D8591] uppercase">
            <Feather className="h-3.5 w-3.5 text-[#D46A8E]" />
            {greeting.noteBadge}
          </span>
          <span
            aria-hidden="true"
            className="font-serif text-[36px] leading-none text-[#EDB9CC]"
          >
            “
          </span>
        </div>

        <h2 className="mt-1 font-serif text-[25px] font-medium tracking-[-0.015em] text-[#2B1D24] sm:text-[28px]">
          {greeting.noteTitle}
        </h2>

        {/* Các đoạn lời chúc hiện mượt mà */}
        <div className="mt-4 space-y-3.5 text-[14.5px] leading-[1.75] text-[#57444E]">
          {greeting.noteParagraphs.map((paragraph, index) => (
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.25 + index * 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>
      </div>

      {/* Chữ ký tối giản */}
      <div className="mt-6 flex items-center justify-between border-t border-[#F1DCE4]/85 pt-4">
        <p className="font-serif italic text-[15px] text-[#9A5570]">
          {sender.signature}
        </p>
        <span className="h-1.5 w-1.5 rounded-full bg-[#E593B1]" />
      </div>
    </motion.article>
  );
}
