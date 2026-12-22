"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { birthdayConfig } from "@/config/birthday";
import { AmbientBackground, type ExperienceStage } from "./AmbientBackground";
import { MusicToggle } from "./MusicToggle";
import { BentoRevealStep } from "./steps/BentoRevealStep";
import { BirthdayPassStep } from "./steps/BirthdayPassStep";
import { CandleBlowStep } from "./steps/CandleBlowStep";
import { ExpiredLockStep } from "./steps/ExpiredLockStep";

type LockStatus = "checking" | "open" | "locked";

function checkIsExpired(): boolean {
  const { enabled, expiresAt } = birthdayConfig.accessLock;
  if (!enabled) return false;
  const expiryTime = new Date(expiresAt).getTime();
  if (Number.isNaN(expiryTime)) return false;
  return Date.now() >= expiryTime;
}

export function BirthdayExperience() {
  const [lockStatus, setLockStatus] = useState<LockStatus>(() =>
    birthdayConfig.accessLock.enabled ? "checking" : "open"
  );
  const [stage, setStage] = useState<ExperienceStage>("pass");
  const [sessionKey, setSessionKey] = useState(0);

  useEffect(() => {
    if (!birthdayConfig.accessLock.enabled) {
      setLockStatus("open");
      return;
    }

    const evaluateLock = () => {
      const params = new URLSearchParams(window.location.search);
      const previewLocked = params.get("preview") === "locked";
      if (previewLocked || checkIsExpired()) {
        setLockStatus("locked");
        setStage("pass");
      } else {
        setLockStatus("open");
      }
    };

    evaluateLock();

    // Kiểm tra định kỳ mỗi 15 giây để tự khóa ngay khi vượt qua mốc expiresAt
    const intervalId = window.setInterval(evaluateLock, 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleReplay = () => {
    setSessionKey((prev) => prev + 1);
    setStage("pass");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeStage: ExperienceStage = lockStatus === "open" ? stage : "pass";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full">
        {/* Nền chuyển sắc mịn thích ứng theo từng chặng cảm xúc */}
        <AmbientBackground stage={activeStage} />

        {/* Nút bật/tắt nhạc nền luôn hiển thị và mặc định BẬT ngay khi mở web */}
        <MusicToggle stage={activeStage} />

        {/* Khi đã quá ngày 17/12 -> hiển thị thẻ niêm phong đã khóa */}
        {lockStatus === "locked" && <ExpiredLockStep />}

        {/* Hành trình 3 màn tương tác mượt mà khi còn hạn */}
        {lockStatus === "open" && (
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
        )}
      </div>
    </MotionConfig>
  );
}
