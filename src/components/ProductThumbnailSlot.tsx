interface ProductThumbnailSlotProps {
  imageUrl?: string;
  alt: string;
}

/**
 * 将来の公式API商品写真に備えた拡張スロット。
 * imageUrl が設定されている場合のみ白背景の正方形サムネイルを表示し、
 * 未設定時は null を返してテキストを左詰めで美しく見せる。
 */
export function ProductThumbnailSlot({
  imageUrl,
  alt,
}: ProductThumbnailSlotProps) {
  if (!imageUrl || !imageUrl.trim()) {
    return null;
  }

  return (
    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line-subtle bg-white p-1.5 shadow-sm sm:h-20 sm:w-20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
