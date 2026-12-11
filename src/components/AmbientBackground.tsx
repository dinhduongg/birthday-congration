"use client";

import { motion } from "framer-motion";
import { birthdayConfig } from "@/config/birthday";

export type ExperienceStage = "pass" | "candle" | "celebrating" | "bento";

interface AmbientBackgroundProps {
  stage: ExperienceStage;
}

export function AmbientBackground({ stage }: AmbientBackgroundProps) {
  const isCandleDark = stage === "candle";
  const isFestive = stage === "celebrating" || stage === "bento";
  const { meshColors } = birthdayConfig.theme;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{ transform: "translateZ(0)" }}
    >
      {/* Nền sáng editorial (Bước 1 & Bước 3) */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{
          backgroundColor: isCandleDark
            ? "#1B1218"
            : isFestive
              ? "#FFF6F8"
              : meshColors.base,
        }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Các đốm sáng chuyển sắc mịn dùng radial-gradient thuần (siêu nhẹ GPU, tuyệt đối không gây chớp đen mobile) */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: isCandleDark ? 0 : 1 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Orb 1 — Hồng anh đào phấn */}
        <motion.div
          className="absolute -top-36 -left-36 h-[560px] w-[560px] rounded-full will-change-transform sm:h-[720px] sm:w-[720px]"
          style={{
            background: `radial-gradient(circle, ${meshColors.orb1} 0%, rgba(250,212,225,0.35) 38%, rgba(250,212,225,0) 70%)`,
          }}
          animate={{
            x: isFestive ? [0, 26, -12, 0] : [0, 14, -8, 0],
            y: isFestive ? [0, 20, -14, 0] : [0, 12, -10, 0],
            opacity: isFestive ? 0.85 : 0.72,
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 2 — Hồng lụa */}
        <motion.div
          className="absolute top-[10%] -right-40 h-[540px] w-[540px] rounded-full will-change-transform sm:h-[700px] sm:w-[700px]"
          style={{
            background: `radial-gradient(circle, ${meshColors.orb2} 0%, rgba(245,198,214,0.35) 38%, rgba(245,198,214,0) 70%)`,
          }}
          animate={{
            x: [0, -22, 10, 0],
            y: [0, 24, -12, 0],
            opacity: isFestive ? 0.86 : 0.7,
          }}
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 3 — Đào hồng dịu */}
        <motion.div
          className="absolute -bottom-40 left-[6%] h-[520px] w-[520px] rounded-full will-change-transform sm:h-[680px] sm:w-[680px]"
          style={{
            background: `radial-gradient(circle, ${meshColors.orb3} 0%, rgba(248,223,216,0.32) 38%, rgba(248,223,216,0) 70%)`,
          }}
          animate={{
            x: [0, 20, -16, 0],
            y: [0, -16, 12, 0],
            opacity: isFestive ? 0.8 : 0.65,
          }}
          transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 4 — Tím lilac dịu tạo chiều sâu */}
        <motion.div
          className="absolute bottom-[8%] right-[4%] h-[440px] w-[440px] rounded-full will-change-transform sm:h-[580px] sm:w-[580px]"
          style={{
            background: `radial-gradient(circle, ${meshColors.orb4} 0%, rgba(235,216,236,0.3) 38%, rgba(235,216,236,0) 70%)`,
          }}
          animate={{
            x: [0, -16, 14, 0],
            y: [0, -18, 14, 0],
            opacity: isFestive ? 0.68 : 0.56,
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Ánh sáng hoàng hôn ấm áp cho Bước 2 (Thổi nến) */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: isCandleDark ? 1 : 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="absolute left-1/2 top-[44%] h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(244,172,197,0.24) 0%, rgba(238,154,122,0.11) 40%, rgba(27,18,24,0) 72%)",
          }}
        />
        <div
          className="absolute -top-24 right-[4%] h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(218,128,166,0.16) 0%, rgba(218,128,166,0) 70%)",
          }}
        />
      </motion.div>
    </div>
  );
}
