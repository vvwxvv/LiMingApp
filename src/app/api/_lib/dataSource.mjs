// Single source of truth for the DATA_SOURCE switch. Pure (no Mongo/store
// imports) so consumers like logSink and the data-source route can read it
// without pulling in the driver or its boot-time throw.

// Exported for tests: pure, so the mongo->mongodb alias can be asserted without
// depending on module-load-time env.
export function normalizeDataSource(raw) {
  const v = String(raw || "").trim().toLowerCase();
  return v === "mongo" ? "mongodb" : v;
}

// "mongo" is accepted as an alias for "mongodb": .env.example used that word for
// years, and a deployer typing it should not crash the whole app at boot.
export const DATA_SOURCE = normalizeDataSource(process.env.DATA_SOURCE);
