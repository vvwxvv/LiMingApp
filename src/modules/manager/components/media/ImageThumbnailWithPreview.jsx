import React, { useState } from "react";
import BootstrapTooltip from "@/components/others/BootstrapTooltip";
import ImageZoomModal from "@/components/images/ImageZoomModal";
import { imageUtils } from '@/utils/imageUtils';
import ImageCaptionTooltip from '@/components/images/ImageCaptionTooltip';

// Cache-busting key for animated GIFs: constant for the whole page load, so
// rendering stays pure (no Date.now() during render).
const MOUNT_TIMESTAMP = Date.now();

const ImageThumbnailWithPreview = ({ 
  src, 
  alt = "thumbnail", 
  tooltip, 
  width = 200, 
  style = {}, 
  onPreview, 
  enableGifRestart = true,
  // New tooltip props
  isCn = false,
  captionEn,
  captionCn,
  showTooltip = true,
  tooltipPosition = 'bottom'
}) => {
  const [open, setOpen] = useState(false);
  
  if (!src) return <span style={{ color: 'var(--fg-45)' }}>-</span>;
  
  const handleClick = (e) => {
    e.stopPropagation();
    if (onPreview) onPreview(src);
    else setOpen(true);
  };

  return (
    <>
      <div className="relative group">
        <BootstrapTooltip title={tooltip || src}>
          <img
            src={enableGifRestart && imageUtils.isGif(src) 
              ? imageUtils.addTimestampToGif(src, MOUNT_TIMESTAMP)
              : src
            }
            alt={alt}
            style={{ 
              width, 
              minWidth: width, 
              height: 'auto', 
              objectFit: 'contain', 
              borderRadius: 4, 
              border: '1px solid var(--hairline)', 
              background: 'var(--color-bg)', 
              display: 'block', 
              cursor: 'pointer', 
              ...style 
            }}
            onClick={handleClick}
            onLoad={() => {
              if (imageUtils.isGif(src)) {
                console.debug('GIF loaded in ImageThumbnailWithPreview:', src);
              }
            }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </BootstrapTooltip>

        {/* Custom tooltip for captions */}
        <ImageCaptionTooltip
          caption={isCn ? captionCn : captionEn}
          altText={alt}
          isCn={isCn}
          showTooltip={showTooltip}
          position={tooltipPosition}
        />
      </div>

      {open && (
        <ImageZoomModal isOpen={open} onClose={() => setOpen(false)} imageUrl={src} title={alt} />
      )}
    </>
  );
};

export default ImageThumbnailWithPreview;
