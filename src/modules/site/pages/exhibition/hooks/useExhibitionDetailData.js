import { useMemo } from "react";
import useData from "@/hooks/useData";

import { filterArtworksHiddenForPage } from "@/utils/mediaMarks";
import useImageGallery from "@/hooks/useImageGallery";
import useWebGallery from "@/hooks/useWebGallery";
import { useWebMatching } from "@/hooks/useWebMatching";
import useExhibitionSlugData from "@/modules/site/pages/exhibition/hooks/useExhibitionSlugData";
import useZoomControl from "@/hooks/useZoomControl";
import useImageModal from "@/hooks/useImageModal";

import { imageConfig } from "@/config/imageConfig";
import { matchExhibitionArtworks } from "@/utils/exhibitionArtworkMatching";

const FALLBACK_IMAGE = "/no-image.png";
const ZOOM_CONFIG = {
  STEP: 0.1,
  MIN: 1,
  MAX: 3,
};

// Normalize a title for cross-collection matching — trim, lowercase, and
// collapse internal whitespace so minor formatting differences
// ("Mountain " vs "mountain") don't cause a missed match.




// Parse a string order into a sortable number; missing / non-numeric
// values become Infinity so they sort AFTER any explicitly-ordered item.


new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

export default function useExhibitionDetailData(slug, isCn, initialExhibition = null) {
  // Resolve slug to exhibition record
  const { exhibition: fetchedExhibition, loading, error: exhibitionError } = useExhibitionSlugData(slug, isCn, !initialExhibition);
  const exhibition = initialExhibition || fetchedExhibition;

  // Fetch images data
  const { data: images, isLoading: imagesLoading, error: imagesError } = useData(
    imageConfig.api.endpoints.list,
    null,
    isCn
  );

  // Fetch web data
  const { data: webs, isLoading: websLoading, error: websError } = useData(
    "/api/web",
    null,
    isCn
  );

  // Fetch videos data
  const { data: videos, isLoading: videosLoading, error: videosError } = useData(
    "/api/video",
    null,
    isCn
  );

  // Fetch all artworks — needed to build the "Works" grid at the bottom
  // of the exhibition page.
  const { data: artworks, isLoading: artworksLoading, error: artworksError } = useData(
    "/api/artwork",
    null,
    isCn
  );

  // Image matching
  const { mainImageUrl, galleryImages } = useImageGallery(images, exhibition, isCn, {
    entityType: "exhibition",
    imageUrlField: "img_url",
    coverImageField: "cover_img_url",
    fallbackImage: FALLBACK_IMAGE,
  });

  // Web matching
  const { galleryWebs } = useWebGallery(webs, exhibition, isCn, {
    webUrlField: "web_url",
  });

  const matchedWebs = useWebMatching(webs, exhibition, isCn);

  // ------------------------------------------------------------------
  // Artwork matching — BIDIRECTIONAL, so an artwork shows up in this
  // exhibition's "Works" grid if EITHER side references the other:
  //
  //   1) Exhibition → Artwork: exhibition.related_artwork contains an
  //      entry ({ title, order, mark }) whose title matches the artwork.
  //      The per-entry order / mark drive custom ordering and marking in
  //      the grid.
  //   2) Artwork → Exhibition: artwork.related_exhibition
  //      contains this exhibition's title.
  //
  // Relying on only one direction used to mean an artwork got missed if
  // only one side of the relationship was filled in when the record was
  // created — checking both directions means nothing falls through the
  // cracks.
  //
  // Legacy fallback: if related_artwork is empty, the old
  // related_artwork_title string array is used so un-migrated records
  // still resolve (those entries carry no order / mark).
  //
  // Ordering: the artwork's own `order.exhibition_page_order` wins (that is
  // what the artwork order page writes for this page); artworks without it
  // fall back to the per-entry order in related_artwork[], then to
  // alphabetical by title.
  // ------------------------------------------------------------------
  const matchedArtworks = useMemo(() => {
    const visibleArtworks = filterArtworksHiddenForPage(artworks, "exhibition_page_order");
    return matchExhibitionArtworks(exhibition, visibleArtworks);
  }, [exhibition, artworks]);

  // Zoom & modal
  const { zoomLevel, handleImageWheel } = useZoomControl(mainImageUrl, ZOOM_CONFIG);
  const { enlargedImage, modalOpen, handleImageClick, handleModalClose } = useImageModal(FALLBACK_IMAGE);

  // Aggregate loading & errors
  const isLoading = loading || imagesLoading || websLoading || videosLoading || artworksLoading;
  const errors = [exhibitionError, imagesError, websError, videosError, artworksError].filter(Boolean);
  const hasError = errors.length > 0;
  const firstError = errors[0] || null;

  return {
    exhibition,
    isLoading,
    hasError,
    firstError,
    errors,
    mainImageUrl,
    galleryImages,
    videos,
    galleryWebs,
    matchedWebs,
    matchedArtworks,
    zoomLevel,
    handleImageWheel,
    enlargedImage,
    modalOpen,
    handleImageClick,
    handleModalClose,
  };
}