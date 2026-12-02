"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  /** Extra classes for the image itself (max height, rounding). */
  className?: string;
  /** Extra classes for the wrapping frame (margins, width, shadow). */
  frameClassName?: string;
  /**
   * "thumb"  – list/related thumbnails: the image keeps its own aspect ratio and
   *            original pixel size, only ever scaled down to fit the card.
   * "native" – large lead image: same idea, plus a blurred copy of the photo
   *            fills the frame behind it so the layout stays balanced.
   */
  fit?: "thumb" | "native";
};

export default function NewsThumb({ src, alt, className = "", frameClassName = "", fit = "thumb" }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const image = (
    <img
      src={src}
      alt={alt}
      className={`block h-auto w-auto max-w-full object-contain ${className}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );

  if (fit === "native") {
    return (
      <div className={`relative flex w-full items-center justify-center overflow-hidden bg-surface-container-low ${frameClassName}`}>
        <div
          aria-hidden="true"
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-40 blur-2xl"
          style={{ backgroundImage: `url("${src}")` }}
        />
        <div className="relative w-fit max-w-full">{image}</div>
      </div>
    );
  }

  return (
    <div className={`w-fit max-w-full overflow-hidden rounded-lg bg-surface-container-low ${frameClassName}`}>
      {image}
    </div>
  );
}