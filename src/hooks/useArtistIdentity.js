"use client";

import { useContext, useMemo, useCallback } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useData from "@/hooks/useData";
import useSiteMeta from "@/hooks/useSiteMeta";

/**
 * useArtistIdentity — the site's identity, read from the database.
 *
 * Source of truth:
 *   About.artist      → site/artist name (one record per language)
 *   About.pdf_url     → portfolio PDF
 *   ArtistContact     → email / phone / address / web_url / social_media
 *   Meta.seo.title    → last-resort site name
 *
 * Nothing here reads NEXT_PUBLIC_APP_PERSON_* or NEXT_PUBLIC_PDF_PORTFOLIO_URL:
 * identity is content, so it lives in the records the manager edits.
 *
 * @returns {{
 *   nameCn: string, nameEn: string, brandName: string,
 *   email: string, phone: string, webUrl: string, instagram: string,
 *   address: string[], socials: object[],
 *   pdfUrl: string, aboutItem: object|null, contact: object|null,
 *   isLoading: boolean
 * }}
 */
export default function useArtistIdentity() {
  const { isCn } = useContext(LanguageContext);
  const { data: rawAbouts, isLoading: aboutLoading } = useData("/api/about");
  const { data: rawContacts, isLoading: contactLoading } = useData("/api/artist-contact");
  const { meta } = useSiteMeta();

  const abouts = useMemo(
    () => (Array.isArray(rawAbouts) ? rawAbouts : rawAbouts ? [rawAbouts] : []),
    [rawAbouts]
  );
  const contacts = useMemo(
    () => (Array.isArray(rawContacts) ? rawContacts : rawContacts ? [rawContacts] : []),
    [rawContacts]
  );

  const contact = useMemo(() => {
    const byLang = contacts.filter((c) => (isCn ? c?.language === "CN" : c?.language === "EN"));
    return byLang[0] || contacts[0] || null;
  }, [contacts, isCn]);

  const aboutItem = useMemo(() => {
    const byLang = abouts.filter((a) => (isCn ? a?.language === "CN" : a?.language === "EN"));
    return byLang[0] || abouts[0] || null;
  }, [abouts, isCn]);

  const nameOf = useCallback((lang) => {
    const rec = abouts.find((a) => a?.language === lang);
    return String(rec?.artist || "").trim();
  }, [abouts]);

  return useMemo(() => {
    const nameEn = nameOf("EN") || nameOf("CN") || String(contact?.artist_name || "").trim();
    const nameCn = nameOf("CN") || nameOf("EN") || String(contact?.artist_name || "").trim();
    const metaTitle = String(meta?.seo?.title || "").trim();
    const socials = Array.isArray(contact?.social_media) ? contact.social_media : [];
    const insta = socials.find((s) => /insta/i.test(String(s?.platform || "")));
    const address = Array.isArray(contact?.address)
      ? contact.address.filter(Boolean)
      : contact?.address
      ? [contact.address]
      : [];

    return {
      nameEn,
      nameCn,
      brandName: (isCn ? nameCn : nameEn) || nameEn || nameCn || metaTitle,
      email: String(contact?.email || "").trim(),
      phone: String(contact?.phone || "").trim(),
      webUrl: String(contact?.web_url || "").trim(),
      instagram: String(insta?.account || insta?.url || "").trim().replace(/^@/, ""),
      address,
      socials,
      pdfUrl: String(aboutItem?.pdf_url || "").trim(),
      aboutItem,
      contact,
      isLoading: Boolean(aboutLoading || contactLoading),
    };
  }, [contact, aboutItem, isCn, meta, nameOf, aboutLoading, contactLoading]);
}
