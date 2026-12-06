"use client";

/**
 * SchemaImageUpload — renders the image upload section only when the schema
 * actually has an image field. The field name and label come from
 * IMAGE_UPLOAD_CONFIGS[entity], so each schema uses its own image field
 * (cover_img_url, img_url, portrait_image_url, …) and schemas with no image
 * (resume, etc.) render nothing.
 */

import React from "react";
import ImageUploadSection from "./ImageUploadSection";
import { IMAGE_UPLOAD_CONFIGS } from "@/modules/manager/components/forms/configs/image_upload_config";

const cap = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : "");

export default function SchemaImageUpload({ entity, form, isCn = false, disabled = false, title, onError }) {
  const cfg = IMAGE_UPLOAD_CONFIGS[entity];
  if (!cfg) return null; // this schema has no image field → no section

  const value = form.watch(cfg.fieldName) ?? "";
  const year = form.watch("year");
  const titleValue = form.watch("title");

  return (
    <ImageUploadSection
      value={value}
      onChange={cfg.createSetValue(form)}
      onError={onError}
      itemLabel={cap(entity)}
      title={title || cfg.title || "Image"}
      isCn={isCn}
      disabled={disabled}
      naming={{ year, title: titleValue }}
      entity={entity}
    />
  );
}
