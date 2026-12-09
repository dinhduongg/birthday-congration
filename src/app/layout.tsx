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
  title: `Happy Birthday, ${birthdayConfig.recipient.name} ✨`,
  description: `Một tấm thiệp sinh nhật nhỏ dành riêng cho ${birthdayConfig.recipient.name}.`,
  openGraph: {
    title: `Happy Birthday, ${birthdayConfig.recipient.name}`,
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
  themeColor: "#FAF7F2",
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
      <body className="font-sans antialiased text-[#231F1D] bg-[#FAF7F2] selection:bg-[#EBD2B4]/60 selection:text-[#231F1D] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
