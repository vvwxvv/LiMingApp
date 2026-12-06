"use client";


import { useContext, useMemo } from "react";
import { Box, Container, Typography } from "@mui/material";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";

// Context & Hooks
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import useFont from '@/hooks/useFont';
import useImageZoom from "@/hooks/useImageZoom";
import useExhibitionDetailData from "@/modules/site/pages/exhibition/hooks/useExhibitionDetailData";

// Alerts / states
import ErrorState from "@/components/alerts/ErrorState";
import FormAlert from "@/components/alerts/FormAlert";
import NoDataInfo from "@/components/alerts/NoDataInfo";
import LoadingAnimation from "@/components/animations/LoadingAnimation";

// Images
import ImageZoomModal from "@/components/images/ImageZoomModal";

// ============================================================
// SHARED SIZE
//   Body-family text size — matches the About page body (12px).
//   Intro / description / caption / artists / preface / metadata
//   values all route through this. Change here, they all follow.
//   (Title / Subtitle / Date keep their own larger sizes on purpose,
//    so the page still has a visual hierarchy.)
// ============================================================
import { TEXT_CONFIG, LAYOUT_CONFIG, INSTALLATION_CONFIG, LOADING_CONFIG, FALLBACK_IMAGE } from "./exhibitionDetailConfig";
import { formatSimpleDateRange, extractParagraphs, textSx, sampleRandom } from "./exhibitionDetailHelpers";

import { SectionNav, InstallationViewsRow, ArtistNameLink, WorksGrid } from "./ExhibitionDetailParts";

export default function ExhibitionDetailPageComponent({ initialExhibition = null }) {
  const { isCn } = useContext(LanguageContext);
  const { isMobile } = useContext(DeviceContext);
  const { slug } = useParams();

  const fonts = {
    detailTitle: useFont("detailTitle").fontFamily,
    detailSubtitle: useFont("detailSubtitle").fontFamily,
    detailDate: useFont("detailDate").fontFamily,
    detailCaption: useFont("detailCaption").fontFamily,
    detailBody: useFont("detailBody").fontFamily,
    detailSectionHeading: useFont("detailSectionHeading").fontFamily,
    detailLink: useFont("detailLink").fontFamily,
    detailMetaLabel: useFont("detailMetaLabel").fontFamily,
    detailMetaValue: useFont("detailMetaValue").fontFamily,
  };

  // ▸ Section-label font family — no role, so it MATCHES the News heading. ◂
  const labelFont = useFont().fontFamily;

  const { modalOpen, selectedImage, handleImageClick, handleModalClose } = useImageZoom();

  const ctx = { isMobile, fonts, themeText: "var(--color-fg)" };

  // All matching (images, webs, and now artworks — bidirectionally) is
  // resolved inside the hook, so the page component just renders
  // whatever comes back.
  const {
    exhibition,
    isLoading,
    hasError,
    firstError,
    galleryImages = [],
    matchedArtworks = [],
  } = useExhibitionDetailData(slug, isCn, initialExhibition);

  const artistSlug = (name) =>
    String(name || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^\p{L}\p{N}_-]/gu, "");

  const exhibitionTitle = exhibition?.title || (isCn ? "无题" : "Untitled");
  const dateRange =
    formatSimpleDateRange(exhibition?.date_start, exhibition?.date_end) ||
    exhibition?.opening_date;

  const finalCoverImageUrl = useMemo(
    () =>
      exhibition?.cover_img_url && exhibition.cover_img_url !== FALLBACK_IMAGE
        ? exhibition.cover_img_url
        : null,
    [exhibition]
  );

  const introductionParas = useMemo(
    () => extractParagraphs(exhibition?.introduction),
    [exhibition]
  );
  const descriptionParas = useMemo(
    () => extractParagraphs(exhibition?.description),
    [exhibition]
  );

  const primaryParas = introductionParas.length ? introductionParas : descriptionParas;
  const trailingParas = introductionParas.length ? descriptionParas : [];

  const relatedArtists = useMemo(() => {
    if (!exhibition?.related_artist) return [];
    const raw = Array.isArray(exhibition.related_artist)
      ? exhibition.related_artist
      : [exhibition.related_artist];
    return raw.filter((name) => String(name || "").trim());
  }, [exhibition]);

  // Random subset (max 3) for the top "Installation Views" row.
  // Reshuffles only when the underlying image id list actually changes.
  const galleryImageIdsKey = useMemo(
    () => galleryImages.map((img) => img.id || img._id || img.img_url).join("|"),
    [galleryImages]
  );
  const installationImages = useMemo(
    () => sampleRandom(galleryImages, INSTALLATION_CONFIG.MAX_IMAGES),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [galleryImageIdsKey]
  );

  const isDataLoading = isLoading;

  const navSections = useMemo(() => {
    const list = [];
    if (installationImages.length) {
      list.push({ id: "installation-views", label: isCn ? "现场图" : "Installation Views" });
    }
    if (primaryParas.length || trailingParas.length) {
      list.push({ id: "press-release", label: isCn ? "新闻稿" : "Press release" });
    }
    if (matchedArtworks.length) {
      list.push({ id: "works", label: isCn ? "作品" : "Works" });
    }
    return list;
  }, [installationImages.length, primaryParas.length, trailingParas.length, matchedArtworks.length, isCn]);

  // A download / full-version link — uses whatever the record provides
  // (web_url today; wire up a dedicated pdf_url field on Exhibition if
  // you want a true file download instead of an external link).
  const downloadHref = exhibition?.web_url || null;

  // ------------------------------------------------------------
  // Loading state — completely blank white screen, nothing else.
  // ------------------------------------------------------------
  if (isDataLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          backgroundColor: LOADING_CONFIG.BG_COLOR,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <LoadingAnimation isLoading />
      </Box>
    );
  }

  if (hasError) {
    return (
      <Box sx={{ mt: 3, px: 2 }}>
        <ErrorState error={firstError} isCn={isCn} />
        <FormAlert
          severity="error"
          message={
            isCn
              ? "加载展览数据时出错，请稍后重试。"
              : "An error occurred while loading exhibition data."
          }
        />
      </Box>
    );
  }

  if (!exhibition) {
    return (
      <Box sx={{ mt: 3 }}>
        <NoDataInfo schemaName="exhibition" isCn={isCn} />
      </Box>
    );
  }

  // Section-label style — News font family (labelFont), 15px, light weight.
  const sectionHeadingSx = {
    ...textSx(TEXT_CONFIG.SECTION_HEADING, ctx),
    fontFamily: labelFont, // override role font → News-heading family
    mb: `${TEXT_CONFIG.SECTION_HEADING.marginBottom || 0}px`,
    pb: "8px",
    borderBottom: "1px solid var(--color-fg)",
    display: "inline-block",
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "var(--color-bg)", color: "var(--color-fg)" }}>
      <Container maxWidth="md" sx={{ px: { xs: 3, md: 4 }, py: { xs: 6, md: 10 } }}>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* 0. Top nav — Installation Views / Press release / Works */}
          <SectionNav sections={navSections} ctx={ctx} />

          {/* 1. Installation Views — up to 3 random gallery images */}
          <Box id="installation-views">
            <InstallationViewsRow
              images={installationImages}
              onImageClick={handleImageClick}
              isMobile={isMobile}
            />
          </Box>

          {/* 2. Header (Title, Artists, Preface / Curator, Subtitle & Date) */}
          <Box
            id="press-release"
            sx={{
              mb: {
                xs: `${LAYOUT_CONFIG.HEADER_MB_MOBILE}px`,
                md: `${LAYOUT_CONFIG.HEADER_MB_DESKTOP}px`,
              },
            }}
          >
            <Typography
              component="h1"
              sx={{
                ...textSx(TEXT_CONFIG.TITLE, ctx),
                m: 0,
                mb: `${TEXT_CONFIG.TITLE.marginBottom}px`,
              }}
            >
              {TEXT_CONFIG.TITLE.italicizeBeforeColon && exhibitionTitle.includes(":") ? (
                <>
                  <span style={{ fontStyle: "italic" }}>
                    {exhibitionTitle.split(":")[0]}
                  </span>
                  :{exhibitionTitle.split(":").slice(1).join(":")}
                </>
              ) : (
                exhibitionTitle
              )}
            </Typography>

            {/* Artists line */}
            {(exhibition.participating_artists || relatedArtists.length > 0) && (
              <Typography
                sx={{
                  ...textSx(TEXT_CONFIG.ARTISTS_LINE, ctx),
                  m: 0,
                  mb: `${TEXT_CONFIG.ARTISTS_LINE.marginBottom}px`,
                }}
              >
                {isCn ? "参展艺术家：" : "Artists: "}
                {exhibition.participating_artists || relatedArtists.join(", ")}
              </Typography>
            )}

            {/* Preface / Curator line */}
            {exhibition.curator && (
              <Typography
                sx={{
                  ...textSx(TEXT_CONFIG.PREFACE_LINE, ctx),
                  m: 0,
                  mb: `${TEXT_CONFIG.PREFACE_LINE.marginBottom}px`,
                }}
              >
                {isCn ? `策展前言：${exhibition.curator}` : `Preface by Curator ${exhibition.curator}`}
              </Typography>
            )}

            {/* Subtitle */}
            {exhibition.subtitle && (
              <Typography
                sx={{
                  ...textSx(TEXT_CONFIG.SUBTITLE, ctx),
                  m: 0,
                  mt: 1,
                  mb: `${TEXT_CONFIG.SUBTITLE.marginBottom}px`,
                }}
              >
                {exhibition.subtitle}
              </Typography>
            )}

            {/* Date */}
            {dateRange && (
              <Typography
                sx={{
                  ...textSx(TEXT_CONFIG.DATE, ctx),
                  m: 0,
                  mt: 1,
                  mb: `${TEXT_CONFIG.DATE.marginBottom}px`,
                }}
              >
                {dateRange}
              </Typography>
            )}

            {/* Body — introduction / description paragraphs, plain text.
                Installation photos already ran in the row above, so the
                body here is text-only (no interleaved images). */}
            {primaryParas.length > 0 && (
              <Box sx={{ mt: `${LAYOUT_CONFIG.BODY_MT}px` }}>
                {primaryParas.map((para, idx) => (
                  <Typography
                    key={idx}
                    sx={{
                      ...textSx(TEXT_CONFIG.INTRO, ctx),
                      whiteSpace: "pre-line",
                      mb: `${TEXT_CONFIG.INTRO.marginBottom}px`,
                      "&:last-of-type": { mb: 0 },
                    }}
                  >
                    {para.replace(/\\n/g, "\n")}
                  </Typography>
                ))}
              </Box>
            )}

            {trailingParas.length > 0 && (
              <Box sx={{ mt: primaryParas.length ? `${LAYOUT_CONFIG.BODY_BLOCK_GAP}px` : `${LAYOUT_CONFIG.BODY_MT}px` }}>
                {trailingParas.map((para, idx) => (
                  <Typography
                    key={idx}
                    sx={{
                      ...textSx(TEXT_CONFIG.DESCRIPTION, ctx),
                      whiteSpace: "pre-line",
                      mb: `${TEXT_CONFIG.DESCRIPTION.marginBottom}px`,
                      "&:last-of-type": { mb: 0 },
                    }}
                  >
                    {para.replace(/\\n/g, "\n")}
                  </Typography>
                ))}
              </Box>
            )}

            {/* Download / full version button */}
            {downloadHref && (
              <Box sx={{ mt: `${LAYOUT_CONFIG.DOWNLOAD_BUTTON_MT}px` }}>
                <Typography
                  component="a"
                  href={downloadHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: "inline-block",
                    fontFamily: fonts.detailMetaLabel,
                    fontSize: "var(--font-size-fine)",
                    letterSpacing: "0.02em",
                    color: "var(--color-fg)",
                    textDecoration: "none",
                    border: "1px solid var(--color-fg)",
                    px: 2,
                    py: 1,
                    transition: "opacity 0.2s ease",
                    "&:hover": { opacity: 0.6 },
                  }}
                >
                  {isCn ? "下载完整版" : "Download Full version"}
                </Typography>
              </Box>
            )}
          </Box>

          {/* 2b. Cover Image & Caption (kept for records that lead with a
              dedicated cover image rather than relying on the gallery row) */}
          {finalCoverImageUrl && (
            <Box
              sx={{
                mb: {
                  xs: `${LAYOUT_CONFIG.COVER_MB_MOBILE}px`,
                  md: `${LAYOUT_CONFIG.COVER_MB_DESKTOP}px`,
                },
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  cursor: "zoom-in",
                  backgroundColor: "var(--surface-1)",
                  mb: exhibition.caption ? 1.5 : 0,
                }}
                onClick={() => handleImageClick(finalCoverImageUrl)}
              >
                <img
                  src={finalCoverImageUrl}
                  alt={exhibitionTitle}
                  style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
                />
              </Box>
              {exhibition.caption && (
                <Typography
                  sx={{ ...textSx(TEXT_CONFIG.COVER_CAPTION, ctx), whiteSpace: "pre-line", px: 0.5 }}
                >
                  {exhibition.caption.replace(/\\n/g, "\n")}
                </Typography>
              )}
            </Box>
          )}

          {/* 3. Video Player */}
          {exhibition.video_url && (
            <Box
              sx={{
                mt: `${LAYOUT_CONFIG.VIDEO_MT}px`,
                mb: `${LAYOUT_CONFIG.VIDEO_MB}px`,
                position: "relative",
                paddingTop: "56.25%",
                width: "100%",
                backgroundColor: "var(--color-fg)",
              }}
            >
              <iframe
                src={exhibition.video_url}
                title="Exhibition Video"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  border: 0,
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </Box>
          )}

          {/* 4. Works — ALL matched artworks (bidirectional match, resolved
              in useExhibitionDetailData), artist-page grid style */}
          {matchedArtworks.length > 0 && (
            <Box
              id="works"
              sx={{
                mt: exhibition.video_url
                  ? 2
                  : {
                      xs: `${LAYOUT_CONFIG.WORKS_MT_MOBILE}px`,
                      md: `${LAYOUT_CONFIG.WORKS_MT_DESKTOP}px`,
                    },
              }}
            >
              <Typography sx={sectionHeadingSx}>{isCn ? "作品" : "Works"}</Typography>
              <WorksGrid
                artworks={matchedArtworks}
                textColor="var(--color-fg)"
                captionFont={fonts.detailCaption}
                metaFont={fonts.detailMetaLabel}
                isCn={isCn}
                isMobile={isMobile}
              />
            </Box>
          )}

          {/* 5. Related Artists — underline hover animation */}
          {relatedArtists.length > 0 && (
            <Box sx={{ mt: `${LAYOUT_CONFIG.RELATED_ARTISTS_MT}px` }}>
              <Typography sx={sectionHeadingSx}>
                {isCn ? "相关艺术家" : "Related Artists"}
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {relatedArtists.map((artist, idx) => (
                  <ArtistNameLink
                    key={`artist-${idx}`}
                    name={artist}
                    slug={artistSlug(artist)}
                    index={idx}
                    isMobile={isMobile}
                    fontFamily={ctx.fonts.detailLink}
                    textColor="var(--color-fg)"
                  />
                ))}
              </Box>
            </Box>
          )}

        </motion.div>
      </Container>

      {/* Image Zoom Modal */}
      <ImageZoomModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        imageUrl={selectedImage || ""}
        title={exhibitionTitle}
        enableGifRestart={true}
      />
    </Box>
  );
}