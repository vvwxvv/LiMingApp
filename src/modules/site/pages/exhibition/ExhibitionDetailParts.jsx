/* ExhibitionDetailParts - the presentational pieces of the exhibition page
   (section nav, installation strip, artist link, work card, works grid).
   Split out of ExhibitionDetailPageComponent.jsx; props in, markup out. */
import { useState } from "react";

import SafeImage from "@/components/media/SafeImage";
import Link from "next/link";
import { motion } from "framer-motion";
import { Box, Typography } from "@mui/material";
import { TEXT_CONFIG, LAYOUT_CONFIG, INSTALLATION_CONFIG, WORKS_GRID_CONFIG } from "./exhibitionDetailConfig";
import { pickResponsive, textSx, makeSlug } from "./exhibitionDetailHelpers";

function SectionNav({ sections, ctx }) {
  if (!sections.length) return null;
  const C = TEXT_CONFIG.NAV_TAB;

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: { xs: "16px", md: "28px" },
        mb: {
          xs: `${LAYOUT_CONFIG.NAV_MB_MOBILE}px`,
          md: `${LAYOUT_CONFIG.NAV_MB_DESKTOP}px`,
        },
      }}
    >
      {sections.map((s) => (
        <Typography
          key={s.id}
          component="a"
          href={`#${s.id}`}
          sx={{
            ...textSx(C, ctx),
            textDecoration: "none",
            cursor: "pointer",
            "&:hover": { opacity: C.activeOpacity },
          }}
        >
          {s.label}
        </Typography>
      ))}
    </Box>
  );
}

// ============================================================
// Installation Views — top row of up to 3 randomly-picked images
// ============================================================
function InstallationViewsRow({ images, onImageClick, isMobile }) {
  if (!images.length) return null;
  const C = INSTALLATION_CONFIG;
  const gap = isMobile ? C.GAP_MOBILE : C.GAP_DESKTOP;
  const columns = isMobile ? C.COLUMNS_MOBILE : images.length;

  return (
    <Box
      sx={{
        mb: {
          xs: `${LAYOUT_CONFIG.INSTALLATION_MB_MOBILE}px`,
          md: `${LAYOUT_CONFIG.INSTALLATION_MB_DESKTOP}px`,
        },
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: `${gap}px`,
      }}
    >
      {images.map((img, idx) => (
        <motion.div
          key={img.id || img._id || idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.06, duration: 0.5 }}
        >
          <Box
            sx={{
              width: "100%",
              aspectRatio: C.ASPECT_RATIO,
              cursor: "zoom-in",
              backgroundColor: "var(--surface-1)",
              overflow: "hidden",
              position: "relative",
            }}
            onClick={() => onImageClick(img.img_url)}
          >
            <SafeImage
              src={img.img_url}
              alt={img.caption_en || img.caption_cn || "Installation view"}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{ objectFit: "cover" }}
            />
          </Box>
        </motion.div>
      ))}
    </Box>
  );
}

// ============================================================
// Artist name link with underline hover animation
// ============================================================
function ArtistNameLink({ name, slug, index, isMobile, fontFamily, textColor }) {
  const [isHovered, setIsHovered] = useState(false);
  const C = TEXT_CONFIG.ARTIST_LINK;
  const fontSize = pickResponsive(C, isMobile, "fontSize");

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: isMobile ? 0 : index * 0.04, duration: 0.3 }}
    >
      <Link
        href={`/artists/${slug}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          textDecoration: "none",
          color: isHovered ? textColor : "var(--fg-45)", // grey → black on hover
          display: "inline-block",
          position: "relative",
          fontFamily,
          fontSize,
          fontWeight: C.fontWeight,
          lineHeight: C.lineHeight,
          opacity: 1,
          padding: "2px 0 4px",
          transition: "color 0.2s ease",
          outline: "none",
        }}
      >
        {name}
      </Link>
    </motion.div>
  );
}

// ============================================================
// Works card — image + artist name + italic title, year
// (same visual language as the artist page's Related Artworks card)
// ============================================================
function WorkCard({ artwork, index, textColor, captionFont, metaFont, isCn, isMobile }) {
  const [isHovered, setIsHovered] = useState(false);
  const R = WORKS_GRID_CONFIG;
  const cardFontSize = isMobile ? R.CARD_FONT_SIZE_MOBILE : R.CARD_FONT_SIZE_DESKTOP;

  const href = `/artworks/${makeSlug(artwork.title)}?artist=${encodeURIComponent(
    (artwork.artist || "").replace(/\s+/g, "-")
  )}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: isMobile ? 0 : (index % 10) * 0.05, duration: 0.5 }}
      style={{ width: "100%" }}
    >
      <Link
        href={href}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          textDecoration: "none",
          color: "inherit",
          display: "flex",
          flexDirection: "column",
          width: "100%",
        }}
      >
        <Box
          sx={{
            width: "100%",
            mb: R.IMAGE_TO_TEXT_GAP,
            backgroundColor: "var(--surface-1)",
            overflow: "hidden",
          }}
        >
          {artwork.cover_img_url ? (
            <img
              src={artwork.cover_img_url}
              alt={artwork.title || ""}
              loading="lazy"
              decoding="async"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                transform: isHovered ? `scale(${R.HOVER_SCALE})` : "scale(1)",
                transition: "transform 0.4s ease-in-out",
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                aspectRatio: "3/2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  fontFamily: metaFont,
                  fontSize: "var(--font-size-xs)",
                  color: textColor,
                  opacity: 0.3,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                {isCn ? "无图" : "No Image"}
              </Typography>
            </Box>
          )}
        </Box>

        <Box
          sx={{
            fontSize: cardFontSize,
            color: isHovered ? textColor : "var(--fg-45)", // grey → black on hover
            lineHeight: R.CARD_LINE_HEIGHT,
            letterSpacing: R.CARD_LETTER_SPACING,
            transition: "color 0.2s ease",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <Typography component="span" sx={{ color: "inherit", fontFamily: captionFont, opacity: 0.9, fontSize: "inherit" }}>
            {artwork.artist || ""}
          </Typography>

          <Box sx={{ color: "inherit", display: "inline-block", position: "relative", width: "fit-content" }}>
            <Typography component="span" sx={{ color: "inherit", fontFamily: captionFont, fontStyle: "italic", opacity: 0.85, fontSize: "inherit" }}>
              {artwork.title || (isCn ? "无题" : "Untitled")}
              {artwork.year && <span style={{ color: "inherit", fontStyle: "normal" }}>, {artwork.year}</span>}
            </Typography>
          </Box>

          {(artwork.medium || artwork.size) && (
            <Typography component="span" sx={{ color: "inherit", fontFamily: metaFont, opacity: R.CARD_META_OPACITY, mt: "2px", fontSize: "inherit" }}>
              {[artwork.medium, artwork.size].filter(Boolean).join(" · ")}
            </Typography>
          )}
        </Box>
      </Link>
    </motion.div>
  );
}

// Works grid — renders every matched artwork (no cap).
function WorksGrid({ artworks, textColor, captionFont, metaFont, isCn, isMobile }) {
  const R = WORKS_GRID_CONFIG;
  const mode = isMobile ? R.GRID_MODE_MOBILE : R.GRID_MODE_DESKTOP;
  const columns = isMobile ? R.GRID_COLUMNS_MOBILE : R.GRID_COLUMNS_DESKTOP;
  const minColumnWidth = isMobile ? R.GRID_MIN_COLUMN_WIDTH_MOBILE : R.GRID_MIN_COLUMN_WIDTH_DESKTOP;
  const rowGap = R.GRID_ROW_GAP ?? R.GRID_GAP;
  const columnGap = R.GRID_COLUMN_GAP ?? R.GRID_GAP;

  const gridTemplateColumns =
    mode === "auto"
      ? `repeat(auto-fill, minmax(${minColumnWidth}px, 1fr))`
      : `repeat(${Math.max(1, Math.floor(columns) || 1)}, 1fr)`;

  return (
    <Box sx={{ display: "grid", gridTemplateColumns, columnGap: `${columnGap}px`, rowGap: `${rowGap}px` }}>
      {artworks.map((aw, i) => (
        <WorkCard
          key={aw.id || aw._id || i}
          artwork={aw}
          index={i}
          textColor={textColor}
          captionFont={captionFont}
          metaFont={metaFont}
          isCn={isCn}
          isMobile={isMobile}
        />
      ))}
    </Box>
  );
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export { SectionNav, InstallationViewsRow, ArtistNameLink, WorksGrid };
