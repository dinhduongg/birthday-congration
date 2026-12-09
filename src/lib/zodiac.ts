import { parseBirthDateParts } from "./age";

export interface ZodiacInfo {
  nameVi: string;
  nameEn: string;
  symbol: string;
  element: string;
  dateRange: string;
  vibe: string;
}

const ZODIAC_TABLE: Array<{
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  info: ZodiacInfo;
}> = [
  {
    startMonth: 3,
    startDay: 21,
    endMonth: 4,
    endDay: 19,
    info: {
      nameVi: "Bạch Dương",
      nameEn: "Aries",
      symbol: "♈",
      element: "Nguyên tố Lửa",
      dateRange: "21/03 – 19/04",
      vibe: "Nhiệt huyết & thẳng thắn",
    },
  },
  {
    startMonth: 4,
    startDay: 20,
    endMonth: 5,
    endDay: 20,
    info: {
      nameVi: "Kim Ngưu",
      nameEn: "Taurus",
      symbol: "♉",
      element: "Nguyên tố Đất",
      dateRange: "20/04 – 20/05",
      vibe: "Gu tinh tế & ấm áp",
    },
  },
  {
    startMonth: 5,
    startDay: 21,
    endMonth: 6,
    endDay: 20,
    info: {
      nameVi: "Song Tử",
      nameEn: "Gemini",
      symbol: "♊",
      element: "Nguyên tố Khí",
      dateRange: "21/05 – 20/06",
      vibe: "Linh hoạt & duyên dáng",
    },
  },
  {
    startMonth: 6,
    startDay: 21,
    endMonth: 7,
    endDay: 22,
    info: {
      nameVi: "Cự Giải",
      nameEn: "Cancer",
      symbol: "♋",
      element: "Nguyên tố Nước",
      dateRange: "21/06 – 22/07",
      vibe: "Tinh tế & sâu sắc",
    },
  },
  {
    startMonth: 7,
    startDay: 23,
    endMonth: 8,
    endDay: 22,
    info: {
      nameVi: "Sư Tử",
      nameEn: "Leo",
      symbol: "♌",
      element: "Nguyên tố Lửa",
      dateRange: "23/07 – 22/08",
      vibe: "Tỏa sáng & hào phóng",
    },
  },
  {
    startMonth: 8,
    startDay: 23,
    endMonth: 9,
    endDay: 22,
    info: {
      nameVi: "Xử Nữ",
      nameEn: "Virgo",
      symbol: "♍",
      element: "Nguyên tố Đất",
      dateRange: "23/08 – 22/09",
      vibe: "Chỉn chu & sắc sảo",
    },
  },
  {
    startMonth: 9,
    startDay: 23,
    endMonth: 10,
    endDay: 22,
    info: {
      nameVi: "Thiên Bình",
      nameEn: "Libra",
      symbol: "♎",
      element: "Nguyên tố Khí",
      dateRange: "23/09 – 22/10",
      vibe: "Cân bằng & thẩm mỹ",
    },
  },
  {
    startMonth: 10,
    startDay: 23,
    endMonth: 11,
    endDay: 21,
    info: {
      nameVi: "Thiên Yết",
      nameEn: "Scorpio",
      symbol: "♏",
      element: "Nguyên tố Nước",
      dateRange: "23/10 – 21/11",
      vibe: "Cuốn hút & bản lĩnh",
    },
  },
  {
    startMonth: 11,
    startDay: 22,
    endMonth: 12,
    endDay: 21,
    info: {
      nameVi: "Nhân Mã",
      nameEn: "Sagittarius",
      symbol: "♐",
      element: "Nguyên tố Lửa",
      dateRange: "22/11 – 21/12",
      vibe: "Tự do & giàu năng lượng",
    },
  },
  {
    startMonth: 12,
    startDay: 22,
    endMonth: 1,
    endDay: 19,
    info: {
      nameVi: "Ma Kết",
      nameEn: "Capricorn",
      symbol: "♑",
      element: "Nguyên tố Đất",
      dateRange: "22/12 – 19/01",
      vibe: "Điềm tĩnh & đáng tin cậy",
    },
  },
  {
    startMonth: 1,
    startDay: 20,
    endMonth: 2,
    endDay: 18,
    info: {
      nameVi: "Bảo Bình",
      nameEn: "Aquarius",
      symbol: "♒",
      element: "Nguyên tố Khí",
      dateRange: "20/01 – 18/02",
      vibe: "Độc đáo & sáng tạo",
    },
  },
  {
    startMonth: 2,
    startDay: 19,
    endMonth: 3,
    endDay: 20,
    info: {
      nameVi: "Song Ngư",
      nameEn: "Pisces",
      symbol: "♓",
      element: "Nguyên tố Nước",
      dateRange: "19/02 – 20/03",
      vibe: "Mềm mại & giàu cảm xúc",
    },
  },
];

export function getZodiacFromBirthDate(birthDateIso: string): ZodiacInfo {
  const { month, day } = parseBirthDateParts(birthDateIso);

  for (const entry of ZODIAC_TABLE) {
    if (entry.startMonth <= entry.endMonth) {
      const afterStart =
        month > entry.startMonth ||
        (month === entry.startMonth && day >= entry.startDay);
      const beforeEnd =
        month < entry.endMonth ||
        (month === entry.endMonth && day <= entry.endDay);
      if (afterStart && beforeEnd) {
        return entry.info;
      }
    } else {
      // Ma Kết vắt ngang từ tháng 12 sang tháng 1
      const inDec = month === entry.startMonth && day >= entry.startDay;
      const inJan = month === entry.endMonth && day <= entry.endDay;
      if (inDec || inJan) {
        return entry.info;
      }
    }
  }

  return ZODIAC_TABLE[8].info;
}
