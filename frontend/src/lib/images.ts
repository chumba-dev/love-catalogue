import imageUrlBuilder from "@sanity/image-url";
import { sanity } from "./sanity";

const builder = sanity ? imageUrlBuilder(sanity) : null;

export function imageUrl(source: unknown, width = 900, quality = 78) {
  if (!builder || !source) return "";
  return builder.image(source as Parameters<typeof builder.image>[0])
    .width(width)
    .quality(quality)
    .auto("format")
    .fit("max")
    .url();
}

export function imageSrcSet(
  source: unknown,
  widths: number[] = [480, 720, 960],
  quality = 78,
) {
  if (!builder || !source) return "";

  const uniqueWidths = [...new Set(widths)]
    .filter((width) => Number.isFinite(width) && width > 0)
    .sort((a, b) => a - b);

  return uniqueWidths
    .map((width) => `${builder.image(source as Parameters<typeof builder.image>[0])
      .width(width)
      .quality(quality)
      .auto("format")
      .fit("max")
      .url()} ${width}w`)
    .join(", ");
}
