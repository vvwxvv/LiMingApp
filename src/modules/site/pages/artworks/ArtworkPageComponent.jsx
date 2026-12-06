"use client";

import React, { useContext, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import SafeImage from "@/components/media/SafeImage";
import { isValidImageSrc } from "@/lib/imageSrc";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import useFont from '@/hooks/useFont';
import useData from "@/hooks/useData";
import { filterByLanguage } from "@/utils/filterByLanguage";
import AlertInfo from "@/components/alerts/AlertInfo";
import LoadingAnimation from "@/components/animations/LoadingAnimation";
import EnquirePopup from "@/modules/site/components/popups/SiteEnquirePopup";

const EDGE = 50;
const PORTRAIT_MAX_WIDTH = 480;

// ── Year ordering ──────────────────────────────────────────────────────────
// The works grid is ordered by `Artwork.year`, NEWEST → OLDEST. Rows with no
// usable year fall to the end; equal years keep their incoming (API) order.
const artworkYearValue = (aw) => {
  const n = parseInt(aw?.year, 10);
  return Number.isNaN(n) ? null : n;
};

const byYearDesc = (a, b) => {
  const ay = artworkYearValue(a);
  const by = artworkYearValue(b);
  if (ay === null && by === null) return 0;
  if (ay === null) return 1; // missing year → after the dated ones
  if (by === null) return -1;
  return by - ay; // recent → early
};

// Normalize an artist/name string for cross-collection matching (generic
// helper — kept local so this page has no dependency on the artists/ folder).
const normalizeName = (s) =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

// Cover video behavior — same convention as ArtworkPageComponent.jsx.
// Portrait hero autoplays immediately (no hover needed); the works grid
// plays on hover, matching the artwork page.
const PORTRAIT_VIDEO_AUTOPLAY_MODE = "always";
const WORK_VIDEO_AUTOPLAY_MODE = "hover";

function ArtworkCell({ artwork, index, text, isCn, isMobile, coverUrl = "" }) {
  const { fontFamily: fallbackFont } = useFont("artworkCardFallback");
  const { fontFamily: captionFont } = useFont("artworkCardCaption");
  const { fontFamily: metaFont } = useFont("artworkCardMeta");

  const slug = String(artwork.title || artwork._id || artwork.id || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\p{L}\p{N}_-]/gu, "");
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef(null);
  const autoplayAlways = WORK_VIDEO_AUTOPLAY_MODE === "always";

  const handleMediaEnter = (e) => {
    e.currentTarget.style.transform = "scale(1.03)";
    if (!autoplayAlways && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };
  const handleMediaLeave = (e) => {
    e.currentTarget.style.transform = "scale(1)";
    if (!autoplayAlways && videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    // The reveal is owned by RevealList (one ScrollTrigger.batch for the whole
    // grid). A second per-card framer observer meant 118 extra IntersectionObservers
    // animating the same elements; this wrapper is now plain.
    <div
      style={{ breakInside: "avoid", marginBottom: "48px", contentVisibility: "auto", containIntrinsicSize: "520px" }}
    >
      <Link
        href={`/artworks/${slug}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ textDecoration: "none", color: "inherit", display: "block" }}
      >
        <div style={{ width: "100%", paddingBottom: "100%", position: "relative", overflow: "hidden", backgroundColor: "var(--surface-1)" }}>
          {artwork.cover_video_url ? (
            <video
              ref={videoRef}
              src={artwork.cover_video_url}
              poster={coverUrl || undefined}
              autoPlay={autoplayAlways}
              muted
              loop
              playsInline
              preload="metadata"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
              onMouseEnter={handleMediaEnter}
              onMouseLeave={handleMediaLeave}
            />
          ) : coverUrl ? (
            <Image src={coverUrl} alt={artwork.title || ""} fill priority fetchPriority="high"
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{ objectFit: "cover", transition: "transform 0.5s ease" }}
              onMouseEnter={handleMediaEnter} onMouseLeave={handleMediaLeave}
            />
          ) : (
            // No cover: a catalogue plate instead of a grey hole. 110 of 118 works
            // have no image, so this state IS the page for most visitors.
            <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: isMobile ? 16 : 22, border: "1px solid var(--hairline)", background: "var(--color-bg)" }}>
              <span style={{ fontFamily: metaFont, fontSize: "var(--font-size-2xs)", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.45 }}>{artwork.year || (isCn ? "无年份" : "Undated")}</span>
              <span style={{ fontFamily: fallbackFont, fontSize: isMobile ? 34 : 48, lineHeight: 1, opacity: 0.16 }}>{String(index + 1).padStart(2, "0")}</span>
            </div>
          )}
        </div>

        <div style={{ marginTop: "16px" }}>
          
          <p style={{ fontFamily: captionFont, fontSize: isMobile ? "11px" : "12px", fontWeight: 300, color: text, margin: "0 0 4px", opacity: 0.7 }}>
            <span style={{ position: "relative", display: "inline" }}>
              <span style={{ fontStyle: "italic" }}>{artwork.title || (isCn ? "无题" : "Untitled")}</span>
              <motion.span
                aria-hidden
                initial={false}
                animate={{ scaleX: isHovered ? 1 : 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  backgroundColor: text,
                  transformOrigin: "left",
                  pointerEvents: "none",
                }}
              />
            </span>
            {artwork.year && `, ${artwork.year}`}
          </p>

          <p style={{ fontFamily: metaFont, fontSize: isMobile ? "11px" : "12px", color: text, margin: 0, opacity: 0.7, fontWeight: 300 }}>
            {[artwork.medium, artwork.size].filter(Boolean).join("\n")}
          </p>
        </div>
      </Link>
    </div>
  );
}

// ============================================================================
// LOADING STATE
//   Full-screen loading animation (spinner + "Loading…") while the artwork
//   data is being fetched — replaces the old blank white screen.
// ============================================================================
function ArtistDetailLoading({ bg }) {
  return (
    <div
      style={{
        position: "relative",
        backgroundColor: bg || "var(--color-bg)",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <LoadingAnimation isLoading />
    </div>
  );
}

export default function ArtistDetailPageComponent({ initialWorks, initialAbouts, initialImages }) {
  const { slug } = useParams();
  const { isCn } = useContext(LanguageContext);
  const { isMobile } = useContext(DeviceContext);
  const { fontFamily: nameFont } = useFont("artistName");
  const { fontFamily: bioFont } = useFont("artistBio");
  const { fontFamily: worksHeadingFont } = useFont("artistWorksHeading");
  const { fontFamily: bodyFont } = useFont("bodyText");

  const text = "var(--color-fg)";
  const bg = "var(--color-bg)";
  const pad = isMobile ? 20 : EDGE;

  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const portraitVideoRef = useRef(null);
  const portraitAutoplayAlways = PORTRAIT_VIDEO_AUTOPLAY_MODE === "always";

  const handlePortraitEnter = (e) => {
    e.currentTarget.style.transform = "scale(1.02)";
    if (!portraitAutoplayAlways && portraitVideoRef.current) {
      portraitVideoRef.current.currentTime = 0;
      portraitVideoRef.current.play().catch(() => {});
    }
  };
  const handlePortraitLeave = (e) => {
    e.currentTarget.style.transform = "scale(1)";
    if (!portraitAutoplayAlways && portraitVideoRef.current) {
      portraitVideoRef.current.pause();
    }
  };

  const artistName = slug
    ? decodeURIComponent(slug).replace(/[-_]/g, " ")
    : "";

  // ── Same data-fetching pattern as useArtistDetailData ──
  const {
    data: rawAbouts = [],
    isLoading: aboutLoading,
    error: aboutError,
    refetch: refetchAbout,
  } = useData("/api/about", null, false, { initialData: initialAbouts, skipInitialFetch: Array.isArray(initialWorks) });
  const {
    data: rawWorks = [],
    isLoading: worksLoading,
    error: worksError,
    refetch: refetchWorks,
  } = useData("/api/artwork", null, false, { initialData: initialWorks, skipInitialFetch: Array.isArray(initialWorks) });
  // Images live in the Image collection; an artwork row carries its cover in
  // `cover_image_url` (NOT `cover_img_url` — the Prisma/seeded field name
  // differ). Fall back to a tag-matched image when the direct field is empty.
  const { data: rawImages = [] } = useData("/api/image", null, false, { initialData: initialImages, skipInitialFetch: Array.isArray(initialWorks) });

  const normalizeTag = (value) =>
    String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

  const imageByTag = useMemo(() => {
    const map = new Map();
    (Array.isArray(rawImages) ? rawImages : []).forEach((img) => {
      const url = img?.img_url;
      if (!url) return;
      [img.tag_en, img.tag_cn].forEach((tag) => {
        const key = normalizeTag(tag);
        if (key && !map.has(key)) map.set(key, url);
      });
    });
    return map;
  }, [rawImages]);

  const resolveCoverUrl = (aw) => {
    // Two spellings are in use across seeds/hand-entered rows.
    const direct = aw?.cover_img_url || aw?.cover_image_url;
    if (isValidImageSrc(direct)) return direct;
    const tagged = imageByTag.get(normalizeTag(aw?.title)) || "";
    return isValidImageSrc(tagged) ? tagged : "";
  };

  const isLoading = aboutLoading || worksLoading;
  // Only a real request failure is an error. "No about rows yet" is NOT an
  // error — treating it as one made the page flash "Loading Failed / System
  // Empty" whenever the about request was still settling or came back empty.
  const hasError = !!aboutError || !!worksError;

  const refetch = () => {
    refetchAbout?.();
    refetchWorks?.();
  };

  // Language-filter artworks, then order by year (newest → oldest).
  const works = useMemo(() => {
    const filtered = filterByLanguage(rawWorks, isCn);
    if (!artistName) return filtered.sort(byYearDesc);
    const key = normalizeName(artistName);
    return filtered
      .filter((w) => normalizeName(w?.artist) === key)
      .sort(byYearDesc);
  }, [rawWorks, isCn, artistName]);

  // Resolve artist from About records (same logic as useArtistDetailData)
  const artist = useMemo(() => {
    if (!artistName) return null;
    const abouts = filterByLanguage(rawAbouts, isCn);
    const key = normalizeName(artistName);
    const about = abouts.find((a) => normalizeName(a?.artist) === key);
    if (!about) return null;
    return {
      name: about.artist || "",
      name_cn: about.artist || "",
      name_en: about.artist || "",
      bio: [about.caption, ...(about.introductions || [])].filter(Boolean).join("\n"),
      bio_cn: [about.caption, ...(about.introductions || [])].filter(Boolean).join("\n"),
      bio_en: [about.caption, ...(about.introductions || [])].filter(Boolean).join("\n"),
      portrait_img_url: about.portrait_image_url || null,
      portrait_video_url: null,
    };
  }, [rawAbouts, isCn, artistName]);

  if (isLoading) return <ArtistDetailLoading bg={bg} />;
  if (hasError) {
    return <AlertInfo message={isCn ? "加载失败" : "Loading Failed"} buttonText={isCn ? "重试" : "Retry"} onBack={refetch} isCn={isCn} />;
  }
  if (!artist && artistName) {
    return <AlertInfo message={isCn ? "未找到艺术家" : "Artist not found"} isCn={isCn} />;
  }

  const name = isCn
    ? artist?.name_cn || artist?.name || artistName
    : artist?.name_en || artist?.name || artistName;
  const bio = isCn
    ? artist?.bio_cn || artist?.bio || ""
    : artist?.bio_en || artist?.bio || "";
  const cols = isMobile ? 1 : 3;

  return (
    <div style={{ backgroundColor: bg, color: text, minHeight: "100vh", padding: `${isMobile ? 24 : 40}px ${pad}px 120px` }}>
      {/* Portrait — video plays in front of / instead of the still image when portrait_video_url is set */}
      {artist && (artist.portrait_video_url || artist.portrait_img_url) && (
        <div style={{ width: "100%", maxWidth: PORTRAIT_MAX_WIDTH, paddingBottom: `${PORTRAIT_MAX_WIDTH * 1.25}px`, height: 0, position: "relative", overflow: "hidden", backgroundColor: "var(--surface-1)", marginBottom: isMobile ? "24px" : "40px" }}>
          {artist.portrait_video_url ? (
            <video
              ref={portraitVideoRef}
              src={artist.portrait_video_url}
              poster={artist.portrait_img_url || undefined}
              autoPlay={portraitAutoplayAlways}
              muted
              loop
              playsInline
              preload="metadata"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
              onMouseEnter={handlePortraitEnter}
              onMouseLeave={handlePortraitLeave}
            />
          ) : (
            <SafeImage src={artist.portrait_img_url} alt={name || ""} fill
              sizes="(max-width: 640px) 100vw, 640px"
              style={{ objectFit: "cover", transition: "transform 0.5s ease" }}
              onMouseEnter={handlePortraitEnter} onMouseLeave={handlePortraitLeave}
            />
          )}
        </div>
      )}

      {/* Name — only when there is one: an empty <p> at 56px left a ~130px dead
          gap above the grid on the all-works view. */}
      {name ? <p style={{ fontFamily: nameFont, fontSize: isMobile ? "30px" : "56px", lineHeight: isMobile ? "38px" : "67.2px", letterSpacing: "0.1em", color: text, margin: `0 0 ${isMobile ? "16px" : "24px"}` }}>{name}</p> : null}

      {/* Bio */}
      {bio && (
        <p style={{ fontFamily: bioFont, fontSize: isMobile ? "13px" : "15px", lineHeight: isMobile ? "22px" : "26px", opacity: 0.8, maxWidth: "640px", whiteSpace: "pre-wrap", color: text, margin: `0 0 ${isMobile ? "40px" : "56px"}` }}>
          {bio}
        </p>
      )}

      {/* Works */}
      {!worksLoading && works.length > 0 && (
        <>
          <p style={{ fontFamily: worksHeadingFont, fontSize: isMobile ? "10px" : "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: text, margin: `0 0 ${isMobile ? "16px" : "24px"}` }}>
            {isCn ? "作品" : "Works"}
          </p>

          <div style={{ columnCount: cols, columnGap: isMobile ? "16px" : "32px" }}>
            {works.map((aw, i) => (
              <ArtworkCell
                key={aw._id || aw.id || i}
                artwork={aw}
                index={i}
                text={text}
                isCn={isCn}
                isMobile={isMobile}
                coverUrl={resolveCoverUrl(aw)}
              />
            ))}
          </div>
        </>
      )}

      {!worksLoading && works.length === 0 && (
        <p style={{ fontFamily: bodyFont, fontSize: "var(--font-size-fine)", color: text, opacity: 0.3, letterSpacing: "0.1em", textTransform: "uppercase" }}>
          {isCn ? "暂无作品" : "No works"}
        </p>
      )}

      <EnquirePopup
        isOpen={!!selectedArtwork}
        onClose={() => setSelectedArtwork(null)}
        artwork={selectedArtwork}
        isCn={isCn}
        fontFamily={bodyFont}
      />
    </div>
  );
}