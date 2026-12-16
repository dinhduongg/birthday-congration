"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { birthdayConfig } from "@/config/birthday";
import { LofiMusicBox } from "@/lib/musicBox";
import type { ExperienceStage } from "./AmbientBackground";

interface MusicToggleProps {
  stage: ExperienceStage;
  autoPlay?: boolean;
}

export function MusicToggle({ stage, autoPlay = true }: MusicToggleProps) {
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
    if (!autoPlay) return;
    let active = true;

    const handleFirstInteraction = (e: Event) => {
      if (!active || userMutedRef.current || isPlayingRef.current) return;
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

    void tryStartMusic().then((started) => {
      if (!active || started || userMutedRef.current) return;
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
    };
  }, [autoPlay, tryStartMusic]);

  useEffect(() => {
    return () => {
      playerRef.current?.dispose();
      playerRef.current = null;
      isPlayingRef.current = false;
    };
  }, []);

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
      title={
        isPlaying
          ? birthdayConfig.copy.music.ariaDisable
          : birthdayConfig.copy.music.ariaEnable
      }
      whileTap={{ scale: 0.94 }}
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D46A8E]/70 ${
        isDark
          ? isPlaying
            ? "glass-dark text-[#FDF2F6] ring-1 ring-[#F4ACC5]/35 hover:border-[#FAD6E4]/40"
            : "glass-dark text-[#E6CED7] hover:border-[#FAD6E4]/35 hover:text-white"
          : isPlaying
            ? "glass-card text-[#2B1D24] ring-1 ring-[#D46A8E]/30 hover:bg-white/90"
            : "glass-card text-[#6E5963] hover:bg-white/90 hover:text-[#2B1D24]"
      }`}
    >
      {/* Đĩa than mini xoay mượt khi đang phát */}
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-full shadow-inner ${
          isPlaying ? "animate-vinyl-spin" : "opacity-80"
        }`}
        style={{
          background:
            "radial-gradient(circle at center, #E993B2 0%, #E993B2 24%, #251B20 26%, #33252C 44%, #1E151A 64%, #31232A 82%, #1A1216 100%)",
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FDF7F9]" />
        <span
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.12) 100%)",
          }}
        />
      </span>

      {/* Biểu tượng loa bật/tắt + nhãn trạng thái rõ ràng */}
      <span className="flex items-center gap-1.5">
        {isPlaying ? (
          <Volume2
            className={`h-3.5 w-3.5 ${
              isDark ? "text-[#F5B0C8]" : "text-[#D46A8E]"
            }`}
          />
        ) : (
          <VolumeX
            className={`h-3.5 w-3.5 ${
              isDark ? "text-[#C6AAB6]" : "text-[#9A818D]"
            }`}
          />
        )}

        <span className="text-xs font-medium tracking-wide">
          {isPlaying
            ? birthdayConfig.copy.music.onLabel
            : birthdayConfig.copy.music.offLabel}
        </span>

        {isPlaying && (
          <span aria-hidden="true" className="ml-0.5 flex h-3 items-end gap-0.5">
            <span
              className={`h-full w-0.5 origin-bottom rounded-full animate-eq-1 ${
                isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
              }`}
            />
            <span
              className={`h-full w-0.5 origin-bottom rounded-full animate-eq-2 ${
                isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
              }`}
            />
            <span
              className={`h-full w-0.5 origin-bottom rounded-full animate-eq-3 ${
                isDark ? "bg-[#F4ACC5]" : "bg-[#D46A8E]"
              }`}
            />
          </span>
        )}
      </span>
    </motion.button>
  );
}
