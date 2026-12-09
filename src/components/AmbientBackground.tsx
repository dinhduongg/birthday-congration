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

      {/* Các đốm sáng chuyển sắc mịn cho chế độ sáng / lễ hội */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: isCandleDark ? 0 : 1 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Orb 1 — Đào phấn ấm */}
        <motion.div
          className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-[90px] sm:h-[540px] sm:w-[540px]"
          style={{ backgroundColor: meshColors.orb1 }}
          animate={{
            x: isFestive ? [0, 28, -12, 0] : [0, 14, -8, 0],
            y: isFestive ? [0, 22, -16, 0] : [0, 12, -10, 0],
            opacity: isFestive ? 0.62 : 0.45,
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 2 — Vàng champagne */}
        <motion.div
          className="absolute top-[18%] -right-28 h-[380px] w-[380px] rounded-full blur-[95px] sm:h-[520px] sm:w-[520px]"
          style={{ backgroundColor: meshColors.orb2 }}
          animate={{
            x: [0, -24, 10, 0],
            y: [0, 28, -14, 0],
            opacity: isFestive ? 0.66 : 0.42,
          }}
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 3 — Hồng đất dịu */}
        <motion.div
          className="absolute -bottom-28 left-[14%] h-[360px] w-[360px] rounded-full blur-[95px] sm:h-[480px] sm:w-[480px]"
          style={{ backgroundColor: meshColors.orb3 }}
          animate={{
            x: [0, 22, -18, 0],
            y: [0, -18, 12, 0],
            opacity: isFestive ? 0.55 : 0.36,
          }}
          transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Orb 4 — Xanh xô thơm tạo chiều sâu tinh tế */}
        <motion.div
          className="absolute bottom-[16%] right-[12%] h-[280px] w-[280px] rounded-full blur-[90px] sm:h-[380px] sm:w-[380px]"
          style={{ backgroundColor: meshColors.orb4 }}
          animate={{
            x: [0, -18, 14, 0],
            y: [0, -20, 16, 0],
            opacity: isFestive ? 0.42 : 0.32,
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
          className="absolute left-1/2 top-[44%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(244,172,197,0.26) 0%, rgba(238,154,122,0.13) 45%, rgba(27,18,24,0) 75%)",
          }}
        />
        <div
          className="absolute -top-20 right-[10%] h-[300px] w-[300px] rounded-full blur-[110px]"
          style={{ backgroundColor: "rgba(218, 128, 166, 0.16)" }}
        />
      </motion.div>

      {/* Lớp hạt giấy tạp chí siêu mịn */}
      <div
        className="editorial-grain absolute inset-0 mix-blend-multiply"
        style={{ opacity: isCandleDark ? 0.035 : 0.028 }}
      />
    </div>
  );
}
