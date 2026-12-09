"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { birthdayConfig } from "@/config/birthday";
import { LofiMusicBox } from "@/lib/musicBox";
import type { ExperienceStage } from "./AmbientBackground";

interface MusicToggleProps {
  stage: ExperienceStage;
}

export function MusicToggle({ stage }: MusicToggleProps) {
  // Mặc định luôn TẮT để không làm người nhận giật mình khi mở link
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<LofiMusicBox | null>(null);
  const isDark = stage === "candle";

  useEffect(() => {
    return () => {
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, []);

  const handleToggle = async () => {
    if (!playerRef.current) {
      playerRef.current = new LofiMusicBox();
    }

    if (isPlaying) {
      playerRef.current.stop();
      setIsPlaying(false);
    } else {
      const started = await playerRef.current.start();
      if (started) {
        setIsPlaying(true);
      }
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={
        isPlaying
          ? birthdayConfig.copy.music.ariaDisable
          : birthdayConfig.copy.music.ariaEnable
      }
      whileTap={{ scale: 0.94 }}
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3.5 transition-all duration-500 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58F56]/70 ${
        isDark
          ? "glass-dark text-[#F5EFE6] hover:border-[#F5EFE6]/30"
          : "glass-card text-[#2A2522] hover:bg-white/85"
      }`}
    >
      {/* Đĩa than mini xoay mượt khi đang phát */}
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-full shadow-inner ${
          isPlaying ? "animate-vinyl-spin" : ""
        }`}
        style={{
          background:
            "radial-gradient(circle at center, #DFB977 0%, #DFB977 24%, #201D1F 26%, #2C282B 44%, #1A181A 64%, #2B272A 82%, #181618 100%)",
        }}
      >
        {/* Tâm đĩa than */}
        <span className="h-1.5 w-1.5 rounded-full bg-[#FAF7F2]" />
        {/* Ánh bóng nhẹ trên mặt đĩa */}
        <span
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.12) 100%)",
          }}
        />
      </span>

      {/* Nhãn trạng thái & sóng âm tối giản */}
      <span className="flex items-center gap-2">
        <span className="text-xs font-medium tracking-wide">
          {isPlaying
            ? birthdayConfig.copy.music.onLabel
            : birthdayConfig.copy.music.offLabel}
        </span>

        <span
          aria-hidden="true"
          className="flex h-3 items-end gap-[2px]"
        >
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#E6C27A]" : "bg-[#B8834B]"
            } ${isPlaying ? "h-full animate-eq-1 origin-bottom" : "h-[4px] opacity-45"}`}
          />
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#E6C27A]" : "bg-[#B8834B]"
            } ${isPlaying ? "h-full animate-eq-2 origin-bottom" : "h-[6px] opacity-45"}`}
          />
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#E6C27A]" : "bg-[#B8834B]"
            } ${isPlaying ? "h-full animate-eq-3 origin-bottom" : "h-[3px] opacity-45"}`}
          />
        </span>
      </span>
    </motion.button>
  );
}
