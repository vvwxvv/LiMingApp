"use client";

/**
 * 404. Same shell and label pack as the error page, so the two cannot drift
 * apart in style or wording.
 */

import React from "react";
import SystemMessage from "@/components/alerts/SystemMessage";
import useStoredIsCn from "@/hooks/useStoredIsCn";
import { SYSTEM_MESSAGE as T } from "@/components/labels/system_labels";

export default function NotFound() {
  const isCn = useStoredIsCn();
  const t = (pair) => (isCn ? pair.cn : pair.en);

  return (
    <SystemMessage
      eyebrow={t(T.notFoundEyebrow)}
      title={t(T.notFoundTitle)}
      body={t(T.notFoundBody)}
      actions={[
        { label: t(T.notFoundHome), href: "/" },
        { label: t(T.notFoundArtworks), href: "/artworks" },
      ]}
    />
  );
}

