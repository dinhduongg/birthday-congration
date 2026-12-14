import type { Metadata } from "next";
import { BirthdayExperience } from "@/components/BirthdayExperience";
import { birthdayConfig } from "@/config/birthday";

const shareTitle =
  birthdayConfig.share.title.trim() ||
  `Chúc Mừng Sinh Nhật, ${birthdayConfig.recipient.name} ✨`;
const shareDescription = birthdayConfig.share.description;
const shareImageAlt =
  birthdayConfig.share.imageAlt.trim() ||
  `Thiệp chúc mừng sinh nhật dành riêng cho ${birthdayConfig.recipient.name}`;
const customShareImage = birthdayConfig.share.customImage.trim();

// Theo chuẩn Next.js 16, đặt images ở page.tsx sẽ ghi đè opengraph-image.tsx khi có customImage;
// khi customImage để trống, bỏ hẳn trường images để tự động dùng ảnh sinh từ opengraph-image.tsx.
export const metadata: Metadata = customShareImage
  ? {
      openGraph: {
        title: shareTitle,
        description: shareDescription,
        type: "website",
        locale: "vi_VN",
        images: [
          {
            url: customShareImage,
            width: 1344,
            height: 756,
            alt: shareImageAlt,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: shareTitle,
        description: shareDescription,
        images: [
          {
            url: customShareImage,
            alt: shareImageAlt,
          },
        ],
      },
    }
  : {};

export default function HomePage() {
  return <BirthdayExperience />;
}
