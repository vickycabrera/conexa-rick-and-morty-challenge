"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface LazyImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  onError?: () => void;
}

export function LazyImage({ src, alt, width, height, className, priority, onError }: LazyImageProps) {
  const [isVisible, setIsVisible] = useState(priority || false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (priority || isVisible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "200px", // Start loading a bit before the card scrolls into view
      },
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority, isVisible]);

  return (
    <div ref={imgRef} className="relative h-full w-full overflow-hidden">
      {isVisible ? (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={className}
          priority={priority}
          unoptimized
          onError={onError}
        />
      ) : (
        // Skeleton / placeholder while the card is still off-screen
        <div className="h-full w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />
      )}
    </div>
  );
}
