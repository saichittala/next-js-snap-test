"use client";

import React, { useState, useEffect } from "react";
import { ImageCompare } from "@/components/arc/image-compare/image-compare";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
  alt?: string;
  className?: string;
  aspectRatio?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Enhanced",
  initialPosition = 50,
  alt = "Before and after comparison",
  className = "",
  aspectRatio: customAspectRatio,
}: BeforeAfterSliderProps) {
  const [aspectRatio, setAspectRatio] = useState<string>(customAspectRatio || "4 / 3");

  useEffect(() => {
    if (customAspectRatio) {
      setAspectRatio(customAspectRatio);
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      if (img.width && img.height) {
        setAspectRatio(`${img.width} / ${img.height}`);
      }
    };
    img.src = beforeSrc;
  }, [beforeSrc, customAspectRatio]);

  return (
    <div className={`arc-image-compare-wrapper ${className}`}>
      <ImageCompare
        before={
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={beforeSrc} alt={`${alt} - ${beforeLabel}`} />
        }
        after={
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={afterSrc} alt={`${alt} - ${afterLabel}`} />
        }
        labels={[beforeLabel, afterLabel]}
        defaultPosition={initialPosition}
        aspectRatio={aspectRatio}
      />
    </div>
  );
}

export default BeforeAfterSlider;
