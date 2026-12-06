import React from "react";
// components/images/ImageCaptionTooltip.jsx
//
// Tooltip wrapper for an image caption. Previously antd Tooltip; now MUI, so the
// admin UI has one tooltip implementation. placement values (top/bottom/left/right)
// are the same strings in both libraries.
import Tooltip from "@mui/material/Tooltip";

/**
 * @param {React.ReactNode} children  the element the tooltip wraps
 * @param {string} captionEn          English caption from the Image record
 * @param {string} captionCn          Chinese caption from the Image record
 * @param {boolean} isCn              language switch
 * @param {"top"|"bottom"|"left"|"right"} placement
 */
const ImageCaptionTooltip = ({ children, captionEn, captionCn, isCn = false, placement = "bottom" }) => {
  const caption = isCn ? captionCn : captionEn;
  if (!caption) return children; // no caption → no tooltip chrome at all

  return (
    <Tooltip title={caption} placement={placement} arrow={false}>
      {/* MUI needs a single element that can hold a ref. */}
      <span style={{ display: "inline-flex" }}>{children}</span>
    </Tooltip>
  );
};

export default ImageCaptionTooltip;
