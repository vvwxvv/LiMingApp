"use client";

import { useState, useCallback } from 'react';
import OptimizedImage from '@/components/images/OptimizedImage';

const MEDIA = { VIDEO_ASPECT: "16 / 9" };

const CoverImage = ({
  coverImageUrl,
  zoomLevel = 1,
  onImageClick,
  onWheel,
  isSmallScreen = false,
  title = "Cover Image",
  alt = "Cover Image",
  videoUrl = ""
}) => {
  // null = not yet loaded, true = portrait, false = landscape
  const [isPortrait, setIsPortrait] = useState(null);

  const handleLoad = useCallback((e) => {
    const { naturalWidth, naturalHeight } = e.target;
    setIsPortrait(naturalHeight > naturalWidth);
  }, []);

  // A video work plays in place of the still: Vimeo links are the only video
  // source the data holds, and an iframe keeps the player on Vimeo's side.
  const vimeoId = (String(videoUrl).match(/vimeo\.com\/(?:video\/)?(\d+)/) || [])[1];
  if (vimeoId) {
    return (
      <div style={{ width: "100%", aspectRatio: MEDIA.VIDEO_ASPECT, border: "1px solid var(--hairline)" }}>
        <iframe
          src={"https://player.vimeo.com/video/" + vimeoId}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          style={{ width: "100%", height: "100%", border: 0, display: "block" }}
        />
      </div>
    );
  }

  // No cover: a plate, not a broken image. Most of the collection has no photo,
  // so this state is the page for most visitors — make it look composed.
  if (!coverImageUrl) {
    return (
      <div aria-hidden="true" style={{ width: "100%", border: "1px solid var(--hairline)", padding: isSmallScreen ? 20 : 28, display: "flex", alignItems: "flex-end", minHeight: isSmallScreen ? 260 : 380 }}>
        <span style={{ fontSize: "var(--font-size-2xs)", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.35 }}>No image yet</span>
      </div>
    );
  }

  return (

    <div className="w-full flex justify-center items-center bg-transparent">
      <OptimizedImage
        src={coverImageUrl}
        alt={alt}
        onClick={onImageClick ? () => onImageClick(coverImageUrl, title) : undefined}
        onWheel={!isSmallScreen ? onWheel : undefined}
        onLoad={handleLoad}
        loading="eager"
        style={{
          display: 'block',
          // Portrait → fill 90vh tall, auto width
          // Landscape → fill 100% width, auto height (capped at 90vh)
          width: isPortrait ? 'auto' : '100%',
          height: isPortrait ? '90vh' : 'auto',
          maxWidth: '100%',
          maxHeight: '90vh',
          objectFit: 'contain',
          transform: !isSmallScreen ? `scale(${zoomLevel})` : 'none',
          transformOrigin: 'center center',
          transition: 'transform 0.2s ease-out',
          cursor: onImageClick ? 'pointer' : 'default',
        }}
      />
    </div>
  );
};

export default CoverImage;