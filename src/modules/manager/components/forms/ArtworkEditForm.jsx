// ArtworkEditForm.jsx — matches Prisma Artwork model
"use client";
import React, { useContext } from "react";

import EditFormLayout from "@/modules/manager/components/forms/shells/EditFormLayout";
import ArtworkFormSection from "@/modules/manager/components/forms/sections/ArtworkFormSection";
import ImageUploadSection from "@/modules/manager/components/forms/images/ImageUploadSection";
import { FormSectionHead } from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";
import { artworkSchema } from "@/schemas/artwork_schema";
import { normalizeArtworkOrder } from "@/utils/artworkOrder";

import { LanguageContext } from "@/components/contexts/LanguageContext";

const API_ENDPOINT = "/api/artwork";
const titles = { en: "Artwork", cn: "作品" };

const getDefaultValues = (item, isCn) => {
  console.debug('ArtworkEditForm: Creating default values for item:', item);

  const defaultValues = {
    cover_img_url: item?.cover_img_url || "",
    related_exhibition: Array.isArray(item?.related_exhibition) 
      ? item.related_exhibition 
      : [],
    artist: item?.artist || "",
    title: item?.title || "",
    type: item?.type || "",
    medium: item?.medium || "",
    year: item?.year || "",
    size: item?.size || "",
    series: item?.series || "",
    caption: item?.caption || "",
    duration: item?.duration || "",
    credits: item?.credits || "",
    special_thanks: item?.special_thanks || "",
    introduction: Array.isArray(item?.introduction) ? item.introduction : [],
    video_url: item?.video_url || "",
    web_url: item?.web_url || "",
    work_value: item?.work_value || "",
    sold: item?.sold || "",
    // `order` is a JSON object now — normalise legacy string values too.
    order: normalizeArtworkOrder(item?.order),
    language: item?.language || (isCn ? "CN" : "EN"),
  };

  console.debug('ArtworkEditForm: Default values created:', defaultValues);
  return defaultValues;
};

export default function ArtworkEditForm({ item }) {
  const { isCn } = useContext(LanguageContext);


  const memoizedGetDefaultValues = React.useCallback(
    (currentItem, isCnValue) => getDefaultValues(currentItem, isCnValue),
    []
  );

  return (
    <EditFormLayout
      key={item?.id || item?._id || 'new'}
      schema={artworkSchema}
      defaultValues={memoizedGetDefaultValues}
      apiRoute={API_ENDPOINT}
      item={item}
      titles={titles}
      onSubmitSuccess={(data) => {
        console.debug('ArtworkEditForm: Submit success:', data);
      }}
      onSubmitError={(error) => {
        console.error('ArtworkEditForm: Submit error:', error);
      }}
    >
      {({ form, colors, disabled, getLabel }) => {
        console.debug('ArtworkEditForm: Inside render, isCn:', isCn);

        const formErrors = form.formState.errors;
        console.debug('ArtworkEditForm: Form state:', {
          isValid: form.formState.isValid,
          errors: formErrors,
          isSubmitting: form.formState.isSubmitting,
          isDirty: form.formState.isDirty,
        });

        return (
          <>
            <ImageUploadSection
              value={form.watch("cover_img_url") || ""}
              onChange={(url) => form.setValue("cover_img_url", url, { shouldDirty: true })}
              onError={(err) => console.debug(err)}
              itemLabel="Artwork"
              isCn={isCn}
              disabled={disabled}
              naming={{ year: form.watch("year"), title: form.watch("title") }}
            />

            <FormSectionHead n="02" title={isCn ? "记录" : "Record"} meta={isCn ? "基本信息 · 1 / 7" : "Basic info · 1 / 7"} />
            <section className="mfl-frame">
              <ArtworkFormSection
                form={form}
                disabled={disabled}
                colors={colors}
                getLabel={getLabel}
                onFieldChange={() => {}}
              />
            </section>
          </>
        );
      }}
    </EditFormLayout>
  );
}