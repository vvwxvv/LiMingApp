"use client";

import { useMemo, useCallback } from "react";
import useArtistIdentity from "@/hooks/useArtistIdentity";

/**
 * useAppTitle — display names and contact identity for the current language.
 *
 * Identity comes from the database (About.artist, ArtistContact), not from
 * NEXT_PUBLIC_APP_PERSON_* environment variables: the manager edits these
 * records, so a change there must show up without a rebuild.
 */
const useAppTitle = (language = "both") => {
  const { nameCn, nameEn, email, instagram, webUrl } = useArtistIdentity();

  const personData = useMemo(
    () => ({
      chinese: nameCn,
      english: nameEn,
      email,
      instagram,
      web: webUrl,
    }),
    [nameCn, nameEn, email, instagram, webUrl]
  );

  const appPerson = useMemo(() => {
    const { chinese, english, email, instagram, web } = personData;
    const currentYear = new Date().getFullYear();

    const baseData = {
      name: chinese,
      englishName: english,
      fullName: `${chinese} ${english}`.trim(),
      fullNameChinese: chinese,
      fullNameEnglish: english,
      displayName: `${chinese} ${english}`.trim(),
      shortName: chinese,
      appName: chinese,
      appNameEnglish: english,
      appTitle: `${chinese} ${english}`.trim(),
      email,
      web,
      social: { instagram },
      copyright: `© ${currentYear} ${chinese} ${english}`.trim() + ". All rights reserved.",
      copyrightChinese: `© ${currentYear} ${chinese}. 保留所有权利。`,
    };

    switch (language) {
      case "en":
        return {
          ...baseData,
          displayName: english,
          shortName: english,
          appName: english,
          appTitle: english,
          copyright: `© ${currentYear} ${english}. All rights reserved.`,
        };
      case "cn":
        return {
          ...baseData,
          displayName: chinese,
          shortName: chinese,
          appName: chinese,
          appTitle: chinese,
          copyright: `© ${currentYear} ${chinese}. 保留所有权利。`,
        };
      default:
        return baseData;
    }
  }, [personData, language]);

  const getNameByLanguage = useCallback(
    (lang) => {
      const { chinese, english } = personData;
      switch (lang) {
        case "en":
          return english;
        case "cn":
          return chinese;
        default:
          return `${chinese} ${english}`.trim();
      }
    },
    [personData]
  );

  const getAppNameByLanguage = useCallback(
    (lang) => {
      const { chinese, english } = personData;
      switch (lang) {
        case "en":
          return english ? `${english} App` : "";
        case "cn":
          return chinese ? `${chinese} App` : "";
        default:
          return `${chinese} ${english}`.trim();
      }
    },
    [personData]
  );

  return {
    ...appPerson,
    getNameByLanguage,
    getAppNameByLanguage,
    raw: personData,
  };
};

export default useAppTitle;
