"use client";

import React, { useContext} from "react";
import { Divider } from "@mui/material";
import FormLayout from "@/modules/manager/components/forms/shells/FormLayout";
import { writingSchema } from "@/schemas/writing_schema";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { IMAGE_UPLOAD_CONFIGS } from "@/modules/manager/components/forms/configs/image_upload_config";

import FormTitle from "@/modules/manager/components/ui/ManagerFormTitle";
import ImageUploadSection from "@/modules/manager/components/forms/images/LegacyImageUploadSection";
import WritingFormSection from "@/modules/manager/components/forms/sections/WritingFormSection";

export default function WritingForm() {
  const setValue = (form, field, value) =>
    form.setValue(field, value, { shouldDirty: true });
  const getValue = (form, field) => form.getValues(field);
  const clearErrors = (form, field) => form.clearErrors(field);
  const reset = (form, defaults) => form.reset(defaults || {});

  const getEndpoint = (mode, id) => {
    if (mode === "update" && id) return `/api/writing?id=${id}`;
    return "/api/writing";
  };

  const WritingFormConfig = {
    itemUrl: "writing",

    api: {
      endpoints: {
        create: "/api/writing",
        update: (id) => `/api/writing?id=${id}`,
      },
      methods: { create: "POST", update: "PUT" },
      headers: { "Content-Type": "application/json" },
    },

    settings: {
      upload: {
        maxFileSize: 10 * 1024 * 1024,
        acceptedFormats: ["image/jpeg", "image/png", "image/webp", "image/gif"],
        uploadPath: "/uploads/writing/",
      },
    },

    setValue,
    getValue,
    reset,
    clearErrors,
    getEndpoint,
  };

  const { isCn } = useContext(LanguageContext);

  // Default values matching Prisma Writing model
  const defaultValues = {
    cover_img_url: "",
    author: "",
    title: "",
    subtitle: "",
    summary: "",
    keywords: "",
    category: "",
    type: "",
    year: "",
    paragraphs: [],
    caption: "",
    status: "",
    tag: [],
    language: isCn ? "CN" : "EN",
  };

  const coverConfig = IMAGE_UPLOAD_CONFIGS.writing;

  return (
    <FormLayout
      schema={writingSchema}
      defaultValues={defaultValues}
      config={WritingFormConfig}
    >
      {({
        form,
        formState,
        isSubmitting,
        watchedValues,
        getLabel,
        onFieldChange,
        colors,
      }) => {
        const handleUploadSuccess = (url) => {
            coverConfig.createSetValue(form)(url);
            formState.clearError();
          };

        const handleUploadError = (err) =>
            formState.setError(err.message || getLabel("uploadError"));

        return (
          <>
            <FormTitle
              schemaNameEn="Writing"
              schemaNameCn="文章"
              isCn={isCn}
            />

            <ImageUploadSection
              title={coverConfig?.title || getLabel("coverImage")}
              imgUrl={watchedValues.cover_img_url}
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
              disabled={isSubmitting}
              getLabel={getLabel}
              register={coverConfig.createRegister(form)}
              fieldName={coverConfig.fieldName}
              form={form}
              colors={colors}
            />

            <WritingFormSection
              form={form}
              disabled={isSubmitting}
              getLabel={getLabel}
              onFieldChange={onFieldChange}
              colors={colors}
            />

            <Divider sx={{ my: 3 }} />
          </>
        );
      }}
    </FormLayout>
  );
}