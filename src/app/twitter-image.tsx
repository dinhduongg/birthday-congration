import {
  createBirthdayOgImage,
  getOgImageAlt,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
} from "@/lib/ogImage";

export const alt = getOgImageAlt();
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image() {
  return createBirthdayOgImage();
}
