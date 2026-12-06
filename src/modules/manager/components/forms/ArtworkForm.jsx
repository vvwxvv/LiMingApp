"use client";

import React, { useContext, useState } from "react";

import FormLayout from "@/modules/manager/components/forms/shells/FormLayout";
import { artworkSchema } from "@/schemas/artwork_schema";
import { LanguageContext } from "@/components/contexts/LanguageContext";

import SchemaImageUpload from "@/modules/manager/components/forms/images/SchemaImageUpload";
import { FormSectionHead } from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";
import ArtworkFormSection from "@/modules/manager/components/forms/sections/ArtworkFormSection";

export default function ArtworkForm() {
  const setValue = (form, field, value) =>
    form.setValue(field, value, { shouldDirty: true });
  const getValue = (form, field) => form.getValues(field);
  const clearErrors = (form, field) => form.clearErrors(field);
  const reset = (form, defaults) => form.reset(defaults || {});

  const getEndpoint = (mode, id) => {
    if (mode === "update" && id) return `/api/artwork?id=${id}`;
    return "/api/artwork";
  };

  const ArtworkFormConfig = {
    itemUrl: "artwork",

    api: {
      endpoints: {
        create: "/api/artwork",
        update: (id) => `/api/artwork?id=${id}`,
      },
      methods: { create: "POST", update: "PUT" },
      headers: { "Content-Type": "application/json" },
    },

    settings: {
      upload: {
        maxFileSize: 10 * 1024 * 1024,
        acceptedFormats: ["image/jpeg", "image/png", "image/webp", "image/gif"],
        uploadPath: "/uploads/artwork/",
      },
    },

    setValue,
    getValue,
    reset,
    clearErrors,
    getEndpoint,
  };

  const { isCn } = useContext(LanguageContext);
  const [tabMeta, setTabMeta] = useState(null);

  // Default values fully matching Prisma Artwork model
  const defaultValues = {
    cover_img_url:               "",
    related_exhibition: [],  // 新增，匹配 Prisma 模型
    artist:         "",
    title:          "",
    type:           "",
    medium:         "",
    year:           "",
    size:           "",
    series:         "",
    caption:        "",
    duration:       "",
    credits:        "",
    special_thanks: "",
    introduction:   [],
    video_url:      "",
    web_url:        "",
    work_value:     "",
    sold:           "",
    order:          { artist_page_order: "", exhibition_page_order: "", art_fair_page_order: "" },
    language:       isCn ? "CN" : "EN",
  };


  return (
    <FormLayout
      schema={artworkSchema}
      defaultValues={defaultValues}
      config={ArtworkFormConfig}
    >
      {({
        form,
        formState,
        isSubmitting,
        getLabel,
        onFieldChange,
        colors,
      }) => {
        const handleUploadError = (err) =>
            formState.setError(err.message || getLabel("uploadError"));

        return (
          <>
            <SchemaImageUpload
              entity="artwork"
              form={form}
              isCn={isCn}
              disabled={isSubmitting}
              onError={handleUploadError}
            />

            <FormSectionHead
              n="02"
              title={(tabMeta && tabMeta.label) || (isCn ? "记录" : "Record")}
              meta={tabMeta ? `${tabMeta.index} / ${tabMeta.total}` : ""}
            />
            <section className="mfl-frame">
              <ArtworkFormSection
                form={form}
                disabled={isSubmitting}
                getLabel={getLabel}
                onFieldChange={onFieldChange}
                colors={colors}
                onTabMeta={setTabMeta}
              />
            </section>
          </>
        );
      }}
    </FormLayout>
  );
}