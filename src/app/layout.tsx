import type { Metadata, Viewport } from "next";
import {
  Be_Vietnam_Pro,
  JetBrains_Mono,
  Playfair_Display,
} from "next/font/google";
import { birthdayConfig } from "@/config/birthday";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: `Chúc Mừng Sinh Nhật, ${birthdayConfig.recipient.name} ✨`,
  description: `Một tấm thiệp sinh nhật nhỏ dành riêng cho ${birthdayConfig.recipient.name}.`,
  openGraph: {
    title: `Chúc Mừng Sinh Nhật, ${birthdayConfig.recipient.name}`,
    description: "Chạm & giữ để mở tấm thiệp sinh nhật đặc biệt hôm nay.",
    type: "website",
    locale: "vi_VN",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#FDF7F9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased text-[#2B1D24] bg-[#FDF7F9] selection:bg-[#F7CFE0]/70 selection:text-[#2B1D24] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
