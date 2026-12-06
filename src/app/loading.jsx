// Route-level loading boundary. Rendered during client-side navigation while
// the next route's payload streams in, so clicking a link never looks frozen.
// (The initial page load is gated separately by LoadingAnimation.)
export default function Loading() {
  return (
    <div
      aria-label="Loading"
      role="status"
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-bg)",
        color: "var(--color-fg)",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-en, monospace)",
          fontSize: "var(--font-size-xs)",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          opacity: 0.5,
        }}
      >
        Loading
      </span>
    </div>
  );
}
