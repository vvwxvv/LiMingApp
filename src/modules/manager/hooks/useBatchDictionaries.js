"use client";

/**
 * useBatchDictionaries — the two bilingual lookups the batch pages need.
 *
 *   1. artistIndex  one artist, two spellings (see below)
 *   2. termIndex    one term, two languages (meta.formTypes: Video / 录像)
 *
 * ── artistIndex ─────────────────────────────────────────────────────────────
 * One artist, two spellings.
 *
 * An artwork row is either the English record ("Li Ming") or the Chinese one
 * ("李明"); there is no Artist table, so the pair has to be proven by the data.
 * Three sources are tried, strongest first:
 *
 *   1. meta.artistPairs        the editor states the pair outright:
 *                              [["Li Ming", "李明"], "Ai Weiwei / 艾未未"]
 *   2. About rows per language one About row says `language: "EN"` with the
 *                              English name and one says `"CN"` with the
 *                              Chinese name — on a single-artist site that is
 *                              the pair, stated by the site itself
 *   3. image tags              image.tag_en → artwork.title (EN row) → artist,
 *                              image.tag_cn → artwork.title (CN row) → artist;
 *                              when those disagree the image proves the pair
 *                              (buildArtistNameIndex counts the votes)
 *
 * The result powers the batch filters and group headers:
 *
 *   index.keyOf("李明")                            → "Li Ming"    (one value)
 *   index.labelFor("Li Ming", { lang: "cn" })      → "李明 / Li Ming"
 *
 * Only the collections whose `artist` column is a free-text string need it;
 * image / video / web already resolve the pair through their tag index.
 */

import { useMemo } from "react";
import useData from "@/hooks/useData";
import useSiteMeta from "@/hooks/useSiteMeta";
import { buildTermIndex } from "@/modules/manager/utils/batch_edit/batchTermIndex";
import {
  buildArtistNameIndex,
  createArtistNameIndex,
  isCjkName,
  normalizeArtistName,
} from "@/modules/site/pages/images/hooks/useArtistNameIndex";

/** Collections with an artist column written in the record's own language. */
const NEEDS_ARTIST_PAIRING = new Set([
  "artwork",
  "series",
  "bibliography",
  "resume",
  "exhibition",
  "event",
  "about",
  "writing",
]);

const asList = (value) => (Array.isArray(value) ? value : []);

/** "Li Ming / 李明" or ["Li Ming", "李明"] → { en, cn } (null when unusable). */
function toPair(entry) {
  const parts = Array.isArray(entry)
    ? entry
    : String(entry ?? "").split(" / ");
  const names = parts.map(normalizeArtistName).filter(Boolean);
  if (names.length !== 2) return null;
  const cjk = names.find(isCjkName);
  const latin = names.find((n) => !isCjkName(n));
  if (!cjk || !latin) return null;
  return { en: latin, cn: cjk };
}

/** Pairs the editor wrote into meta (either key spelling, in either shape). */
function pairsFromMeta(meta) {
  if (!meta || typeof meta !== "object") return [];
  const list = asList(meta.artistPairs ?? meta.artist_pairs);
  return list.map(toPair).filter(Boolean);
}

/** One About row per language names the site's artist in both languages. */
function pairsFromAbout(abouts) {
  const byLang = { EN: new Set(), CN: new Set() };
  for (const row of asList(abouts)) {
    const lang = String(row?.language || "").trim().toUpperCase();
    const name = normalizeArtistName(row?.artist);
    if (!name || !(lang in byLang)) continue;
    byLang[lang].add(name);
  }
  // Ambiguous once a site lists several artists per language — leave those to
  // meta.artistPairs instead of guessing which row pairs with which.
  if (byLang.EN.size !== 1 || byLang.CN.size !== 1) return [];
  const en = [...byLang.EN][0];
  const cn = [...byLang.CN][0];
  if (!en || !cn || en === cn) return [];
  return [{ en, cn, names: [en, cn] }];
}

/**
 * @param {string} entity            e.g. "video"
 * @param {object} [options]
 * @param {boolean} [options.artistPairing=true]  false when the page already
 *   resolves artists through its tag index (image / video / web)
 */
export default function useBatchDictionaries(entity, { artistPairing = true } = {}) {
  const enabled = artistPairing && NEEDS_ARTIST_PAIRING.has(entity);
  // Works carry the names and titles, images carry the language votes, About
  // states the pair, meta can override. list_cache keeps repeat reads cheap.
  const { data: artworks = [] } = useData(enabled ? "/api/artwork?fields=title,artist" : null);
  const { data: images = [] } = useData(enabled ? "/api/image" : null);
  const { data: abouts = [] } = useData(enabled ? "/api/about" : null);
  // meta is always needed: it is also the bilingual term dictionary. Going
  // through useSiteMeta keeps this to the one /api/meta request the page makes.
  const { meta } = useSiteMeta({ pageLoad: false });

  const artistIndex = useMemo(() => {
    if (!enabled) return null;
    const works = asList(artworks);
    if (!works.length) return null;

    const voted = buildArtistNameIndex(works, asList(images)).pairs;
    const stated = [...pairsFromMeta(meta), ...pairsFromAbout(abouts)];

    // One canonical key per name: the first pair that claims a name wins, so an
    // explicit meta pair is never overruled by a vote.
    const taken = new Set();
    const pairs = [];
    for (const pair of [...stated, ...voted]) {
      const en = normalizeArtistName(pair.en);
      const cn = normalizeArtistName(pair.cn);
      if (!en || !cn || en === cn) continue;
      if (taken.has(en.toLowerCase()) || taken.has(cn.toLowerCase())) continue;
      taken.add(en.toLowerCase());
      taken.add(cn.toLowerCase());
      pairs.push({ en, cn, count: pair.count || 0, names: pair.names || [en, cn] });
    }

    return createArtistNameIndex(pairs);
  }, [enabled, artworks, images, abouts, meta]);

  // The site's bilingual vocabulary (meta.formTypes) so `type` reads as
  // "Video" / "录像" and both spellings are one filter value.
  const termIndex = useMemo(() => {
    const formTypes = meta?.formTypes || null;
    return formTypes ? buildTermIndex(formTypes) : null;
  }, [meta]);

  return { artistIndex, termIndex };
}


