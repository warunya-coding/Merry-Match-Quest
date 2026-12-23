import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CustomAssetMap } from '../types/game';

interface SpriteImageProps {
  assetId?: string;
  src: string;
  alt: string;
  customAssets?: CustomAssetMap;
  className?: string;
  fallbackLabel?: string;
  draggable?: boolean;
}

export const SpriteImage: React.FC<SpriteImageProps> = ({
  assetId,
  src,
  alt,
  customAssets,
  className = 'h-full w-full object-contain',
  fallbackLabel,
  draggable = false,
}) => {
  const resolvedSrc = (assetId && customAssets?.[assetId]) || src;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#8DD5F5]/30 via-[#B8A6E8]/30 to-[#F4BFD1]/30 p-2 text-center border border-[#EFCB80]/50"
      >
        <Sparkles className="h-7 w-7 text-[#EFCB80] mb-1" />
        <span className="text-xs font-semibold text-[#172C52] leading-tight line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={draggable}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
