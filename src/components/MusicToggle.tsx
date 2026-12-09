"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { birthdayConfig } from "@/config/birthday";
import { LofiMusicBox } from "@/lib/musicBox";
import type { ExperienceStage } from "./AmbientBackground";

interface MusicToggleProps {
  stage: ExperienceStage;
}

export function MusicToggle({ stage }: MusicToggleProps) {
  // Mặc định BẬT nhạc ngay khi vào trang (tự kích hoạt ở lần chạm đầu tiên nếu trình duyệt chặn autoplay)
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<LofiMusicBox | null>(null);
  const userMutedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const isDark = stage === "candle";

  const tryStartMusic = useCallback(async () => {
    if (userMutedRef.current || isPlayingRef.current) return false;
    if (!playerRef.current) {
      playerRef.current = new LofiMusicBox();
    }
    const started = await playerRef.current.start();
    if (started && !userMutedRef.current) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    let active = true;

    const handleFirstInteraction = (e: Event) => {
      if (!active || userMutedRef.current || isPlayingRef.current) return;
      // Nếu người dùng bấm trực tiếp vào chính nút nhạc thì để handleToggle xử lý
      if (
        buttonRef.current &&
        e.target instanceof Node &&
        buttonRef.current.contains(e.target)
      ) {
        return;
      }
      void tryStartMusic().then((started) => {
        if (started) {
          removeUnlockListeners();
        }
      });
    };

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", handleFirstInteraction, true);
      window.removeEventListener("touchstart", handleFirstInteraction, true);
      window.removeEventListener("keydown", handleFirstInteraction, true);
      window.removeEventListener("click", handleFirstInteraction, true);
    };

    // Thử phát ngay lập tức khi vừa vào trang
    void tryStartMusic().then((started) => {
      if (!active || started || userMutedRef.current) return;
      // Nếu trình duyệt (nhất là iOS/Android) chặn autoplay trước khi chạm,
      // tự động mở nhạc ngay ở lần chạm đầu tiên bất kỳ trên màn hình
      window.addEventListener("pointerdown", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
      window.addEventListener("touchstart", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
      window.addEventListener("keydown", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
      window.addEventListener("click", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
    });

    return () => {
      active = false;
      removeUnlockListeners();
      playerRef.current?.dispose();
      playerRef.current = null;
      isPlayingRef.current = false;
    };
  }, [tryStartMusic]);

  const handleToggle = async () => {
    if (!playerRef.current) {
      playerRef.current = new LofiMusicBox();
    }

    if (isPlaying) {
      userMutedRef.current = true;
      playerRef.current.stop();
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      userMutedRef.current = false;
      const started = await playerRef.current.start();
      if (started) {
        isPlayingRef.current = true;
        setIsPlaying(true);
      }
    }
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={
        isPlaying
          ? birthdayConfig.copy.music.ariaDisable
          : birthdayConfig.copy.music.ariaEnable
      }
      whileTap={{ scale: 0.94 }}
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3.5 transition-all duration-500 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D46A8E]/70 ${
        isDark
          ? "glass-dark text-[#FDF2F6] hover:border-[#FAD6E4]/35"
          : "glass-card text-[#2B1D24] hover:bg-white/88"
      }`}
    >
      {/* Đĩa than mini xoay mượt khi đang phát */}
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-full shadow-inner ${
          isPlaying ? "animate-vinyl-spin" : ""
        }`}
        style={{
          background:
            "radial-gradient(circle at center, #E993B2 0%, #E993B2 24%, #251B20 26%, #33252C 44%, #1E151A 64%, #31232A 82%, #1A1216 100%)",
        }}
      >
        {/* Tâm đĩa than */}
        <span className="h-1.5 w-1.5 rounded-full bg-[#FDF7F9]" />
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

        <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
            } ${isPlaying ? "h-full animate-eq-1 origin-bottom" : "h-[4px] opacity-45"}`}
          />
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
            } ${isPlaying ? "h-full animate-eq-2 origin-bottom" : "h-[6px] opacity-45"}`}
          />
          <span
            className={`w-[2px] rounded-full transition-colors ${
              isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
            } ${isPlaying ? "h-full animate-eq-3 origin-bottom" : "h-[3px] opacity-45"}`}
          />
        </span>
      </span>
    </motion.button>
  );
}
