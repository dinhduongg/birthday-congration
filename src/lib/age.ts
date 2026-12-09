export interface LiveAgeStats {
  totalDays: number;
  hours: number;
  minutes: number;
  seconds: number;
  sunOrbits: number;
  formattedBirthDate: string;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * Tách năm, tháng, ngày một cách ổn định từ chuỗi ISO để không bị lệch múi giờ SSR/CSR.
 */
export function parseBirthDateParts(isoDate: string): {
  year: number;
  month: number;
  day: number;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }
  const fallback = new Date(isoDate);
  return {
    year: fallback.getFullYear(),
    month: fallback.getMonth() + 1,
    day: fallback.getDate(),
  };
}

/**
 * Tính chính xác số ngày, giờ, phút, giây đã hiện diện trên Trái Đất
 * và số vòng quay quanh Mặt Trời (tuổi hiện tại).
 */
export function computeLiveAge(birthDateIso: string, now: Date): LiveAgeStats {
  const birthTime = new Date(birthDateIso).getTime();
  const nowTime = now.getTime();
  const diffMs = Math.max(0, nowTime - birthTime);

  const totalDays = Math.floor(diffMs / MS_PER_DAY);
  const remAfterDays = diffMs % MS_PER_DAY;
  const hours = Math.floor(remAfterDays / MS_PER_HOUR);
  const remAfterHours = remAfterDays % MS_PER_HOUR;
  const minutes = Math.floor(remAfterHours / MS_PER_MINUTE);
  const seconds = Math.floor((remAfterHours % MS_PER_MINUTE) / MS_PER_SECOND);

  const { year, month, day } = parseBirthDateParts(birthDateIso);
  let sunOrbits = now.getFullYear() - year;
  const hasHadBirthdayThisYear =
    now.getMonth() + 1 > month ||
    (now.getMonth() + 1 === month && now.getDate() >= day);
  if (!hasHadBirthdayThisYear) {
    sunOrbits = Math.max(0, sunOrbits - 1);
  }

  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");

  return {
    totalDays,
    hours,
    minutes,
    seconds,
    sunOrbits,
    formattedBirthDate: `${dd}.${mm}.${year}`,
  };
}
