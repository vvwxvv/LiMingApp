"use client";

import React, { useCallback, useMemo } from "react";
import ImageForm from "@/modules/manager/components/forms/ImageForm";
import LoadingLayer from "@/components/animations/LoadingLayer";
import AlertInfo from "@/components/alerts/AlertInfo";
import useData from "@/hooks/useData";
import { imageConfig } from "@/config/imageConfig";
export default function ImageCreatePage() {
  const { data: artworks = [], isLoading: l1, error: e1, refetch: r1 } =
    useData(imageConfig?.tagSourceDataSources?.artwork?.list);

  const { data: events = [], isLoading: l2, error: e2, refetch: r2 } =
    useData(imageConfig?.tagSourceDataSources?.event?.list);

  const { data: exhibitions = [], isLoading: l3, error: e3, refetch: r3 } =
    useData(imageConfig?.tagSourceDataSources?.exhibition?.list);

  const isLoading = l1 || l2 || l3;
  const hasError  = !!(e1 || e2 || e3);

  // Build the keyed object that TAG_SOURCE_REGISTRY.dataKey values map to.
  // Keys must exactly match the `dataKey` entries in TAG_SOURCE_REGISTRY.
  const relatedData = useMemo(() => ({
    artwork: artworks,
    event:   events,
    exhibition: exhibitions,
  }), [artworks, events, exhibitions]);

  const handleRetry = useCallback(() => {
    r1(); r2(); r3();
  }, [r1, r2, r3]);

  if (isLoading) return <LoadingLayer isLoading={true} />;

  if (hasError) return (
    <AlertInfo
      message="连接失败 | connection failed"
      subMessage="系统不可用 | system unavailable"
      buttonText="重试 | try again"
      onBack={handleRetry}
      isCn={true}
    />
  );

  return <ImageForm relatedData={relatedData} />;
}