// EnquireEditForm.jsx — matches Prisma Enquire model
"use client";

import React, { useContext, useCallback } from "react";
import {
  Divider,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  FormHelperText,
} from "@mui/material";
import EditFormLayout from "@/modules/manager/components/forms/shells/EditFormLayout";
import { enquireSchema } from "@/schemas/enquire_schema"; // Ensure correct path
import { LanguageContext } from "@/components/contexts/LanguageContext";

const API_ENDPOINT = "/api/enquire";
const titles = { en: "Enquiry", cn: "咨询" };

// 从 item 数据生成表单默认值
const getDefaultValues = (item) => {
  console.debug("EnquireEditForm: Creating default values for item:", item);

  const defaultValues = {
    name: item?.name || "",
    email: item?.email || "",
    message: item?.message || "",
    status: item?.status || "Pending",
  };

  console.debug("EnquireEditForm: Default values created:", defaultValues);
  return defaultValues;
};

export default function EnquireEditForm({ item }) {
  const { isCn } = useContext(LanguageContext);


  // Stable identity: the body only forwards its argument, so no deps needed.
  const memoizedGetDefaultValues = useCallback((currentItem) => getDefaultValues(currentItem), []);

  return (
    <EditFormLayout
      key={item?.id || item?._id || "new"}
      schema={enquireSchema}
      defaultValues={memoizedGetDefaultValues}
      apiRoute={API_ENDPOINT}
      item={item}
      titles={titles}
      onSubmitSuccess={(data) => {
        console.debug("EnquireEditForm: Submit success:", data);
      }}
      onSubmitError={(error) => {
        console.error("EnquireEditForm: Submit error:", error);
      }}
    >
      {({ form }) => {
        console.debug("EnquireEditForm: Inside render, isCn:", isCn);

        const { register } = form;
        const formErrors = form.formState.errors;
        // These were referenced but never defined: the form crashed on render.
        const getLabel = (key) => key.charAt(0).toUpperCase() + key.slice(1);
        const disabled = form.formState.isSubmitting;
        console.debug("EnquireEditForm: Form state:", {
          isValid: form.formState.isValid,
          errors: formErrors,
          isSubmitting: form.formState.isSubmitting,
          isDirty: form.formState.isDirty,
        });

        return (
          <>
            {/* 所有表单字段 */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
              
              {/* Contact Information */}
              <TextField
                label={getLabel("name")}
                {...register("name")}
                disabled={disabled}
                fullWidth
                size="small"
                error={!!formErrors.name}
                helperText={formErrors.name?.message}
                required
              />
              <TextField
                label={getLabel("email")}
                {...register("email")}
                disabled={disabled}
                fullWidth
                size="small"
                error={!!formErrors.email}
                helperText={formErrors.email?.message}
                required
              />
              
              {/* Message */}
              <TextField
                label={getLabel("message")}
                {...register("message")}
                disabled={disabled}
                fullWidth
                size="small"
                multiline
                rows={4}
                error={!!formErrors.message}
                helperText={formErrors.message?.message}
              />

              {/* Status */}
              <FormControl fullWidth size="small" error={!!formErrors.status}>
                <InputLabel>{getLabel("status")}</InputLabel>
                <Select
                  {...register("status")}
                  disabled={disabled}
                  label={getLabel("status")}
                  defaultValue="Pending"
                >
                  <MenuItem value="Pending">Pending / 待处理</MenuItem>
                  <MenuItem value="Responded">Responded / 已回复</MenuItem>
                  <MenuItem value="Closed">Closed / 已关闭</MenuItem>
                </Select>
                {formErrors.status && (
                  <FormHelperText>{formErrors.status.message}</FormHelperText>
                )}
              </FormControl>
            </Box>

            <Divider sx={{ my: 3 }} />
          </>
        );
      }}
    </EditFormLayout>
  );
}