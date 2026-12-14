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

function resolveMetadataBase(): URL {
  const configured = birthdayConfig.share.siteUrl.trim();
  if (configured) {
    return new URL(
      configured.startsWith("http") ? configured : `https://${configured}`
    );
  }
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;
  if (envUrl) {
    return new URL(envUrl.startsWith("http") ? envUrl : `https://${envUrl}`);
  }
  return new URL("http://localhost:3000");
}

const shareTitle =
  birthdayConfig.share.title.trim() ||
  `Chúc Mừng Sinh Nhật, ${birthdayConfig.recipient.name} ✨`;
const shareDescription = birthdayConfig.share.description;

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: shareTitle,
  description: shareDescription,
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    type: "website",
    locale: "vi_VN",
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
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
