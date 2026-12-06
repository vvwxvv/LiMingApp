// hooks/useFont.js
'use client';
import { useContext, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { LanguageContext } from '@/components/contexts/LanguageContext';
import { TYPE_SCALE, resolveFontFamily } from '@/lib/typography';
import { useTypeSettings } from '@/components/contexts/TypographyContext';

/**
 * useFont(role?)
 * ─────────────────────────────────────────────────────────────────────────
 * Language-aware wrapper around `resolveFontFamily` (lib/typography.js).
 * It returns FONT FAMILIES ONLY — never sizes, line-heights or tracking.
 *
 * @param {string} [role] a key in TYPE_SCALE (e.g. 'sectionTitle').
 *                        Unknown / missing → the `body` role.
 *
 * @returns {Object}
 *   fontFamily              this role's stack
 *   style                   { fontFamily } — spread-safe, family-only
 *   contentFontFamily       body copy        (role: bodyText)
 *   contentTitleFontFamily  headings         (role: sectionTitle)
 *   inputFontFamily         form inputs      (role: input)
 *   buttonFontFamily        button labels    (role: button)
 *   labelFontFamily         form labels      (role: label)
 *
 * Usage:
 *   const { fontFamily } = useFont('artistName');
 *   const { contentFontFamily } = useFont();
 *   <div style={{ fontFamily, fontSize: "var(--font-size-lg)" }}>…</div>
 */
export default function useFont(role) {
  const { isCn } = useContext(LanguageContext);
  const pathname = usePathname() || "";
  const scope = pathname.startsWith("/manager") ? "manager" : "site";
  const lang = isCn ? 'zh' : 'en';
  // Settings are { site, manager }. useFont picks the scope from the route:
  // /manager/* uses the manager font, everything else uses the site font.
  const settings = useTypeSettings();
  const families = settings[scope].families;
  const typeScale = settings.site.roles; // sizes: footer/hero are site concepts

  return useMemo(() => {
    const effectiveRole =
      typeof role === 'string' && TYPE_SCALE[role] ? role : 'body';

    const fontFamily = resolveFontFamily(effectiveRole, lang, families, scope);

    return {
      fontFamily,
      style: { fontFamily },
      contentFontFamily: resolveFontFamily('bodyText', lang, families, scope),
      contentTitleFontFamily: resolveFontFamily('sectionTitle', lang, families, scope),
      inputFontFamily: resolveFontFamily('input', lang, families, scope),
      buttonFontFamily: resolveFontFamily('button', lang, families, scope),
      labelFontFamily: resolveFontFamily('label', lang, families, scope),
      // Saved sizes per part (see TYPE_ROLES) — components read, never invent.
      typeScale,
    };
  }, [role, lang, families, typeScale, scope]);
}
