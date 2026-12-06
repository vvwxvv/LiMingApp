// Pure helpers + config extracted from ManagerCard.jsx so that file stays inside
// its size gate. No React, no hooks — just data rules and animation/config objects.
// Imported back by ManagerCard.jsx.

export const DEBOUNCE_MS = 600;

export const isVideoUrl = (url) => {
  if (!url) return false;
  const videoFormats = [
    ".mp4", ".webm", ".ogg", ".mov", ".avi", ".mkv", ".m3u8", "/iframe", "/watch",
  ];
  const urlLower = url.toLowerCase();
  return (
    videoFormats.some((format) => urlLower.includes(format)) ||
    urlLower.includes("youtube.com") ||
    urlLower.includes("youtu.be") ||
    urlLower.includes("vimeo.com") ||
    urlLower.includes("cloudflarestream.com")
  );
};

export const isImageField = (key) => {
  if (!key) return false;
  const lowerKey = key.toString().toLowerCase();
  return (
    lowerKey.includes("image") || lowerKey.includes("img") ||
    lowerKey.includes("photo") || lowerKey.includes("picture") ||
    lowerKey.includes("avatar") || lowerKey.includes("portrait") ||
    lowerKey.includes("cover")
  );
};

export function editTargetFor(editHref, item) {
  if (typeof editHref !== "function" || !item) return null;
  const id = item._id || item.id;
  return id ? editHref(id) : null;
}

export const ANIMATION_VARIANTS = {
  underline: {
    initial: { scaleX: 0 },
    animate: { scaleX: 1 },
    transition: { type: "spring", stiffness: 300, damping: 20, duration: 0.3 },
  },
  card: { hover: { y: -2, transition: { duration: 0.2 } } },
  button: { tap: { scale: 0.95 }, hover: { scale: 1.05 } },
  fadeIn: {
    initial: { opacity: 0, y: 5 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -5 },
    transition: { duration: 0.25 },
  },
  expand: {
    initial: { height: 0, opacity: 0 },
    animate: {
      height: "auto",
      opacity: 1,
      transition: {
        height: { type: "spring", stiffness: 200, damping: 25 },
        opacity: { duration: 0.25, delay: 0.1 },
      },
    },
    exit: { height: 0, opacity: 0, transition: { duration: 0.3 } },
  },
  accordion: {
    initial: { height: 0, opacity: 0 },
    animate: {
      height: "auto",
      opacity: 1,
      transition: {
        height: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      },
    },
    exit: { height: 0, opacity: 0, transition: { duration: 0.2 } },
  },
};

export const DEFAULT_CONFIG = {
  ui: {
    borderStyle: "border border-[var(--hairline)] dark:border-white/25",
    shadowStyle: "",
    backgroundColor: "bg-transparent",
    hoverTransition: "transition-colors duration-200 hover:border-[var(--color-fg)]",
    roundedCorners: "rounded-none",
    cardHeight: "min-h-[480px] h-auto",
    accordionCardHeight: "min-h-[120px] h-auto",
    spacing: { cardPadding: "p-4", cardMargin: "mb-4" },
  },
  typography: {
    title: {
      className: "font-medium text-black dark:text-white",
      style: { fontSize: "var(--font-size-md-plus)", lineHeight: "1.25", letterSpacing: "-0.015em" },
    },
    sub: {
      className: "text-black dark:text-white",
      style: {
        fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
        fontSize: "var(--font-size-3xs)",
        lineHeight: "1.5",
        opacity: 0.62,
      },
    },
  },
  buttons: {
    expand: "p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200",
  },
};
