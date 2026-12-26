import Image from "next/image";

const cardSizes = "(max-width: 650px) calc(100vw - 24px), (max-width: 900px) calc(50vw - 25px), (max-width: 1272px) calc(33.33vw - 23px), 402px";
const detailSizes = "(max-width: 650px) calc(100vw - 24px), (max-width: 852px) calc(100vw - 32px), (max-width: 900px) 820px, (max-width: 1272px) calc(60vw - 48px), 713px";

export function ProductPhoto({ src, alt, detail = false }: { src: string; alt: string; detail?: boolean }) {
  return <Image
    src={src}
    alt={alt}
    fill
    sizes={detail ? detailSizes : cardSizes}
    quality={detail ? 85 : 75}
    loading={detail ? "eager" : "lazy"}
    fetchPriority={detail ? "high" : undefined}
  />;
}
