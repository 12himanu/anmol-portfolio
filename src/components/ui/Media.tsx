import Image from "next/image";
import type { ImageAsset } from "@/types";

type Props = {
  image: ImageAsset;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Fill the parent (parent must be positioned) */
  fill?: boolean;
};

/** Single image component for the whole site (next/image with sensible defaults). */
export default function Media({ image, className = "", sizes = "100vw", priority, fill = true }: Props) {
  const isSvg = image.src.endsWith(".svg");
  const common = {
    src: image.src,
    alt: image.alt,
    sizes,
    priority,
    unoptimized: isSvg,
    className: `object-cover ${className}`,
  };
  return fill ? <Image {...common} alt={image.alt} fill /> : <Image {...common} alt={image.alt} width={image.width} height={image.height} />;
}
