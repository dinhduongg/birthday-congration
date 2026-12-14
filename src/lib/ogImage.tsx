import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { birthdayConfig } from "@/config/birthday";
import { parseBirthDateParts } from "@/lib/age";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_IMAGE_CONTENT_TYPE = "image/png";

export function getOgImageAlt(): string {
  return (
    birthdayConfig.share.imageAlt.trim() ||
    `Thiệp chúc mừng sinh nhật dành riêng cho ${birthdayConfig.recipient.name}`
  );
}

const fontsDir = join(process.cwd(), "src", "assets", "fonts");

const beVietnamRegularPromise = readFile(
  join(fontsDir, "BeVietnamPro-Regular.ttf")
);
const beVietnamSemiBoldPromise = readFile(
  join(fontsDir, "BeVietnamPro-SemiBold.ttf")
);
const playfairSemiBoldPromise = readFile(
  join(fontsDir, "PlayfairDisplay-SemiBold.ttf")
);
const playfairItalicPromise = readFile(
  join(fontsDir, "PlayfairDisplay-Italic.ttf")
);

export async function createBirthdayOgImage(): Promise<ImageResponse> {
  const [
    beVietnamRegular,
    beVietnamSemiBold,
    playfairSemiBold,
    playfairItalic,
  ] = await Promise.all([
    beVietnamRegularPromise,
    beVietnamSemiBoldPromise,
    playfairSemiBoldPromise,
    playfairItalicPromise,
  ]);

  const { recipient, greeting, copy } = birthdayConfig;
  const { day, month } = parseBirthDateParts(recipient.birthDate);
  const dateStamp = `${String(day).padStart(2, "0")} · ${String(month).padStart(2, "0")}`;

  // Tự động co cỡ chữ tên người nhận nếu tên dài để luôn cân đối trên 1-2 dòng đẹp mắt
  const nameFontSize =
    recipient.name.length > 14 ? 62 : recipient.name.length > 10 ? 70 : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          background:
            "linear-gradient(135deg, #FDF7F9 0%, #FCEBF2 48%, #F6DDE8 100%)",
          fontFamily: "Be Vietnam Pro",
        }}
      >
        {/* Các đốm ánh sáng hồng phấn & tím lilac mềm tạo chiều sâu tạp chí */}
        <div
          style={{
            position: "absolute",
            top: -120,
            left: -100,
            width: 480,
            height: 480,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(250,212,225,0.85) 0%, rgba(250,212,225,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -140,
            right: -90,
            width: 520,
            height: 520,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(235,216,236,0.82) 0%, rgba(235,216,236,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 240,
            left: 440,
            width: 360,
            height: 360,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(248,223,216,0.7) 0%, rgba(248,223,216,0) 70%)",
          }}
        />

        {/* Tấm thẻ kính mờ editorial chính */}
        <div
          style={{
            width: 1096,
            height: 526,
            display: "flex",
            flexDirection: "row",
            alignItems: "stretch",
            justifyContent: "space-between",
            borderRadius: 36,
            background: "rgba(255, 255, 255, 0.84)",
            border: "2px solid rgba(255, 255, 255, 0.96)",
            boxShadow: "0 28px 70px -24px rgba(138, 62, 92, 0.22)",
            padding: 36,
            position: "relative",
          }}
        >
          {/* Cột trái: Tiêu đề nghệ thuật & lời mời mở thiệp */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              paddingRight: 36,
              paddingLeft: 12,
              paddingTop: 8,
              paddingBottom: 8,
            }}
          >
            {/* Dải nhãn trên cùng */}
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  background: "#FDF0F5",
                  border: "1.5px solid rgba(212, 106, 142, 0.28)",
                  borderRadius: 999,
                  padding: "8px 18px",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#D46A8E",
                    marginRight: 10,
                  }}
                />
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: "0.14em",
                    color: "#B44F72",
                  }}
                >
                  {recipient.passCode}
                </span>
              </div>

              <span
                style={{
                  fontSize: 17,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  color: "#9A808D",
                }}
              >
                {dateStamp}
              </span>
            </div>

            {/* Lời chào chính & tên người nhận */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 12,
              }}
            >
              <span
                style={{
                  fontFamily: "Playfair Display",
                  fontStyle: "italic",
                  fontWeight: 500,
                  fontSize: 40,
                  lineHeight: 1.2,
                  color: "#B8597B",
                }}
              >
                {greeting.heroPrefix}
              </span>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "baseline",
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: "Playfair Display",
                    fontWeight: 600,
                    fontSize: nameFontSize,
                    lineHeight: 1.12,
                    color: "#2B1D24",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {recipient.name}
                </span>
                <span
                  style={{
                    fontFamily: "Playfair Display",
                    fontWeight: 600,
                    fontSize: nameFontSize,
                    lineHeight: 1.12,
                    color: "#D46A8E",
                  }}
                >
                  .
                </span>
              </div>

              <span
                style={{
                  marginTop: 18,
                  fontSize: 21,
                  lineHeight: 1.55,
                  color: "#68525D",
                  maxWidth: 560,
                }}
              >
                {copy.step1.headline} — chạm mở thiệp, thổi nến và rút quẻ may
                mắn tuổi mới nhé.
              </span>
            </div>

            {/* Nút lời mời chạm mở quà phía dưới */}
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                marginTop: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  background: "#2B1D24",
                  borderRadius: 999,
                  padding: "13px 26px",
                  boxShadow: "0 14px 30px -10px rgba(43, 29, 36, 0.42)",
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#F4A4C0",
                    marginRight: 12,
                  }}
                />
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    color: "#FDF7F9",
                  }}
                >
                  {copy.step1.holdButtonIdle}
                </span>
              </div>

              <span
                style={{
                  marginLeft: 18,
                  fontSize: 15,
                  fontWeight: 600,
                  letterSpacing: "0.1em",
                  color: "#A48A97",
                }}
              >
                {recipient.edition}
              </span>
            </div>
          </div>

          {/* Cột phải: Khung trưng bày chiếc bánh kem hồng phấn ánh nến ấm áp */}
          <div
            style={{
              width: 378,
              height: "100%",
              borderRadius: 28,
              background:
                "linear-gradient(160deg, #2A1A24 0%, #1B1218 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              overflow: "hidden",
              border: "1.5px solid rgba(246, 206, 222, 0.25)",
            }}
          >
            {/* Quầng sáng ánh nến phía sau bánh */}
            <div
              style={{
                position: "absolute",
                top: 46,
                left: 59,
                width: 260,
                height: 260,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255,214,158,0.44) 0%, rgba(242,150,182,0.2) 48%, rgba(27,18,24,0) 74%)",
              }}
            />

            {/* Nhãn nhỏ phía trên khung bánh */}
            <div
              style={{
                position: "absolute",
                top: 24,
                display: "flex",
                alignItems: "center",
                borderRadius: 999,
                border: "1px solid rgba(245, 184, 206, 0.28)",
                background: "rgba(245, 184, 206, 0.12)",
                padding: "6px 14px",
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  color: "#F7C7D8",
                }}
              >
                {copy.step1.cardLabel}
              </span>
            </div>

            {/* Minh họa vector bánh kem hồng phấn tối giản đồng bộ 100% với Bước 2 */}
            <svg
              width="280"
              height="290"
              viewBox="0 0 260 270"
              fill="none"
              style={{ marginTop: 28 }}
            >
              <defs>
                <linearGradient id="ogFlameOuter" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#FFF6CC" />
                  <stop offset="48%" stopColor="#F8B46D" />
                  <stop offset="100%" stopColor="#E47A6A" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="ogFlameInner" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="70%" stopColor="#FFE8B0" />
                  <stop offset="100%" stopColor="#F9BC7A" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="ogCakeBody" x1="0" y1="0" x2="1" y2="0.8">
                  <stop offset="0%" stopColor="#FFF0F5" />
                  <stop offset="55%" stopColor="#F8D8E4" />
                  <stop offset="100%" stopColor="#EBC2D2" />
                </linearGradient>
                <linearGradient id="ogFrosting" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDFE" />
                  <stop offset="100%" stopColor="#FCE9F0" />
                </linearGradient>
                <linearGradient id="ogCandle" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFF9FB" />
                  <stop offset="55%" stopColor="#FBE6EE" />
                  <stop offset="100%" stopColor="#EBC6D5" />
                </linearGradient>
                <linearGradient id="ogPlate" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#E5CCD6" />
                  <stop offset="50%" stopColor="#FDF4F7" />
                  <stop offset="100%" stopColor="#DEC0CC" />
                </linearGradient>
              </defs>

              {/* Đốm sao ánh sáng siêu mảnh xung quanh nến */}
              <circle cx="78" cy="76" r="2.2" fill="#F8C8DA" opacity="0.7" />
              <circle cx="188" cy="68" r="2.6" fill="#FFE6B8" opacity="0.75" />
              <circle cx="196" cy="116" r="1.8" fill="#F8C8DA" opacity="0.55" />
              <circle cx="68" cy="118" r="1.8" fill="#FFE6B8" opacity="0.5" />

              {/* Quầng sáng quanh ngọn lửa */}
              <ellipse cx="130" cy="74" rx="22" ry="26" fill="#FAD08E" opacity="0.22" />
              {/* Ngọn lửa ngoài */}
              <path
                d="M130 46 C139 60, 143 71, 141 81 C139 89, 135 94, 130 94 C125 94, 121 89, 119 81 C117 71, 121 60, 130 46 Z"
                fill="url(#ogFlameOuter)"
              />
              {/* Lõi lửa sáng */}
              <path
                d="M130 61 C135 70, 136 77, 135 84 C134 89, 132 92, 130 92 C128 92, 126 89, 125 84 C124 77, 125 70, 130 61 Z"
                fill="url(#ogFlameInner)"
              />

              {/* Bấc nến */}
              <path
                d="M130 94 L130 105"
                stroke="#4B343E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Thân nến sọc hồng thạch anh */}
              <rect x="123" y="104" width="14" height="48" rx="4" fill="url(#ogCandle)" />
              <path
                d="M123 116 L137 111 M123 128 L137 123 M123 140 L137 135"
                stroke="#D97899"
                strokeWidth="1.6"
                opacity="0.65"
              />

              {/* Mặt bánh */}
              <ellipse cx="130" cy="154" rx="66" ry="16" fill="#FFF7FA" />

              {/* Thân bánh kem dâu pastel */}
              <path
                d="M64 154 L64 214 C64 226, 94 234, 130 234 C166 234, 196 226, 196 214 L196 154 Z"
                fill="url(#ogCakeBody)"
              />

              {/* Dải kem chảy */}
              <path
                d="M64 154 C64 166, 94 172, 130 172 C166 172, 196 166, 196 154 L196 167 C191 174, 185 182, 179 178 C173 174, 170 166, 163 171 C156 176, 154 189, 146 187 C138 185, 138 172, 130 173 C122 174, 121 186, 113 185 C105 184, 104 173, 97 171 C90 169, 86 181, 79 180 C72 179, 68 171, 64 167 Z"
                fill="url(#ogFrosting)"
              />

              {/* Ngọc trai trang trí tối giản */}
              <circle cx="94" cy="158" r="3" fill="#E285A4" />
              <circle cx="114" cy="162" r="2.5" fill="#F2B4C8" />
              <circle cx="147" cy="162" r="2.5" fill="#E8C59B" />
              <circle cx="166" cy="158" r="3" fill="#E285A4" />

              {/* Đường viền nhẹ thân bánh */}
              <path
                d="M64 202 C82 211, 108 214, 130 214 C152 214, 178 211, 196 202"
                stroke="#E6BCCB"
                strokeWidth="1.5"
                opacity="0.7"
              />

              {/* Đĩa gốm tối giản */}
              <ellipse cx="130" cy="235" rx="92" ry="16" fill="url(#ogPlate)" />
              <ellipse cx="130" cy="233" rx="74" ry="10" fill="#F7E8EE" opacity="0.75" />
              <ellipse cx="130" cy="251" rx="74" ry="7" fill="rgba(0,0,0,0.42)" />
            </svg>

            {/* Dòng chú thích nhỏ phía dưới khung bánh */}
            <span
              style={{
                position: "absolute",
                bottom: 22,
                fontSize: 13,
                letterSpacing: "0.08em",
                color: "#D8B9C6",
              }}
            >
              ƯỚC MỘT ĐIỀU NHỎ NHÉ
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        {
          name: "Be Vietnam Pro",
          data: beVietnamRegular,
          style: "normal",
          weight: 400,
        },
        {
          name: "Be Vietnam Pro",
          data: beVietnamSemiBold,
          style: "normal",
          weight: 600,
        },
        {
          name: "Playfair Display",
          data: playfairSemiBold,
          style: "normal",
          weight: 600,
        },
        {
          name: "Playfair Display",
          data: playfairItalic,
          style: "italic",
          weight: 500,
        },
      ],
    }
  );
}
