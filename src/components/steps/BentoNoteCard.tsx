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
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-[#9A8C81] uppercase">
            <Feather className="h-3.5 w-3.5 text-[#C58F56]" />
            {greeting.noteBadge}
          </span>
          <span
            aria-hidden="true"
            className="font-serif text-[36px] leading-none text-[#DFC5A4]"
          >
            “
          </span>
        </div>

        <h2 className="mt-1 font-serif text-[25px] font-medium tracking-[-0.015em] text-[#221D1A] sm:text-[28px]">
          {greeting.noteTitle}
        </h2>

        {/* Các đoạn lời chúc hiện mượt mà */}
        <div className="mt-4 space-y-3.5 text-[14.5px] leading-[1.75] text-[#4E4640]">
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
      <div className="mt-6 flex items-center justify-between border-t border-[#EAE2D7]/80 pt-4">
        <p className="font-serif italic text-[15px] text-[#7A624B]">
          {sender.signature}
        </p>
        <span className="h-1.5 w-1.5 rounded-full bg-[#D9B07E]" />
      </div>
    </motion.article>
  );
}
