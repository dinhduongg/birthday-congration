import confetti from "canvas-confetti";
import { birthdayConfig } from "@/config/birthday";

/**
 * Pháo giấy tông pastel & vàng champagne tinh tế khi thổi tắt nến.
 */
export function fireCandleCelebrationConfetti(): void {
  if (typeof window === "undefined") return;

  const colors = [...birthdayConfig.theme.confettiColors];

  confetti({
    particleCount: 55,
    spread: 72,
    startVelocity: 36,
    gravity: 0.82,
    ticks: 260,
    scalar: 0.92,
    origin: { x: 0.5, y: 0.54 },
    colors,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 28,
      angle: 60,
      spread: 52,
      startVelocity: 32,
      gravity: 0.85,
      ticks: 240,
      scalar: 0.85,
      origin: { x: 0.12, y: 0.62 },
      colors,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 28,
      angle: 120,
      spread: 52,
      startVelocity: 32,
      gravity: 0.85,
      ticks: 240,
      scalar: 0.85,
      origin: { x: 0.88, y: 0.62 },
      colors,
      disableForReducedMotion: true,
    });
  }, 240);
}

/**
 * Pháo giấy nhẹ nhàng khi rút trúng Quẻ Sinh Nhật.
 */
export function fireGachaRevealConfetti(originX = 0.5, originY = 0.65): void {
  if (typeof window === "undefined") return;

  confetti({
    particleCount: 34,
    spread: 60,
    startVelocity: 26,
    gravity: 0.9,
    ticks: 180,
    scalar: 0.8,
    origin: { x: originX, y: originY },
    colors: [...birthdayConfig.theme.confettiColors],
    disableForReducedMotion: true,
  });
}
