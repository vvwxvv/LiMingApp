"use client";

/**
 * Route-level error boundary. Keeps the layout and replaces the failed
 * segment. All copy comes from the label pack, all styling from tokens, so a
 * theme or language swap reaches this page without editing it.
 */

import React, { useEffect } from "react";
import SystemMessage from "@/components/alerts/SystemMessage";
import useStoredIsCn from "@/hooks/useStoredIsCn";
import reportClientError from "@/lib/reportClientError";
import { SYSTEM_MESSAGE as T } from "@/components/labels/system_labels";

export default function Error({ error, reset }) {
  const isCn = useStoredIsCn();
  const t = (pair) => (isCn ? pair.cn : pair.en);

  useEffect(() => {
    reportClientError(error);
  }, [error]);

  return (
    <SystemMessage
      eyebrow={t(T.errorEyebrow)}
      title={t(T.errorTitle)}
      body={t(T.errorBody)}
      actions={[
        { label: t(T.errorRetry), onClick: () => reset() },
        { label: t(T.home), href: "/" },
      ]}
      footnote={error && error.digest ? "ref: " + error.digest : undefined}
    />
  );
}

