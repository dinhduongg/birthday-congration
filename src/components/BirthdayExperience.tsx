"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import {
  AmbientBackground,
  type ExperienceStage,
} from "./AmbientBackground";
import { MusicToggle } from "./MusicToggle";
import { BentoRevealStep } from "./steps/BentoRevealStep";
import { BirthdayPassStep } from "./steps/BirthdayPassStep";
import { CandleBlowStep } from "./steps/CandleBlowStep";

export function BirthdayExperience() {
  const [stage, setStage] = useState<ExperienceStage>("pass");
  const [sessionKey, setSessionKey] = useState(0);

  const handleReplay = () => {
    setSessionKey((prev) => prev + 1);
    setStage("pass");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full">
        {/* Nền chuyển sắc mịn thích ứng theo từng chặng cảm xúc */}
        <AmbientBackground stage={stage} />

        {/* Bước 4: Nút đĩa than bật/tắt nhạc nền nhẹ nhàng (mặc định TẮT) */}
        <MusicToggle stage={stage} />

        {/* Hành trình 3 màn tương tác mượt mà */}
        <AnimatePresence mode="wait">
          {stage === "pass" && (
            <BirthdayPassStep
              key={`pass-${sessionKey}`}
              onUnlock={() => setStage("candle")}
            />
          )}

          {(stage === "candle" || stage === "celebrating") && (
            <CandleBlowStep
              key={`candle-${sessionKey}`}
              onCandleBlownOut={() => setStage("celebrating")}
              onComplete={() => setStage("bento")}
            />
          )}

          {stage === "bento" && (
            <BentoRevealStep
              key={`bento-${sessionKey}`}
              onReplay={handleReplay}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
