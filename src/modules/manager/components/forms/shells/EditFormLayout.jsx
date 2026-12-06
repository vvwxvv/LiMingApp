// components/shared/EditFormLayout.jsx
"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import ManagerCreateEditFormLayout from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";

import { LanguageContext } from "@/components/contexts/LanguageContext";
import { useFormState } from "@/hooks/useFormState";
import FormAlert from "@/components/alerts/FormAlert";


import DataNotFound from "@/components/alerts/DataNotFound";
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";
import { useContext, useEffect, useMemo, useCallback } from "react";
import {
  createLabelResolver,
  
  createEditSubmitHandler,
  validateEditItem,
} from "@/modules/manager/utils/forms/FormLayoutUtils";
import { FormSettingsProvider, useFormSettings } from "@/modules/manager/components/forms/settings/FormSettingsContext";
import { resolveFormKey } from "@/modules/manager/components/forms/settings/formKey";
import { applyRequired, requiredFieldsFromSettings } from "@/modules/manager/components/forms/settings/applyRequired";
import { useLiveZodResolver } from "@/modules/manager/components/forms/settings/useLiveZodResolver";

// Header stats: count leaf values the artist actually filled.
const STAT_SKIP = new Set(["_id", "id", "createdAt", "updatedAt", "__v", "order", "language"]);
function countFilled(values) {
  let filled = 0;
  let total = 0;
  Object.entries(values || {}).forEach(([key, value]) => {
    if (STAT_SKIP.has(key)) return;
    if (value && typeof value === "object" && !Array.isArray(value)) return;
    total += 1;
    const isFilled = Array.isArray(value) ? value.length > 0 : value !== "" && value !== null && value !== undefined;
    if (isFilled) filled += 1;
  });
  return { filled, total };
}

// LM-001 from the record's order object (or a plain number), else nothing.
function formatRecordNo(item) {
  if (!item) return "";
  const order = item.order;
  let value = "";
  if (order && typeof order === "object") {
    const first = Object.values(order).find((v) => v !== null && v !== undefined && v !== "");
    value = first !== undefined ? String(first) : "";
  } else if (order !== null && order !== undefined && order !== "") {
    value = String(order);
  }
  if (!value) return "";
  return "LM-" + value.padStart(3, "0");
}

/* ------------------------------------------------------------------ */
/*  Reusable edit-form wrapper                                        */
/*  schema        : zod schema                                        */
/*  defaultValues : (item, isCn) => object                            */
/*  apiRoute      : "/api/about"  (no /:id)                           */
/*  item          : existing document                                 */
/*  children      : (form, getLabel, disabled) => ReactNode   */
/* ------------------------------------------------------------------ */
export default function EditFormLayout({ schema, defaultValues, apiRoute, item, children, titles, config }) {
  const formKey = resolveFormKey(config, apiRoute);
  return (
    <FormSettingsProvider formKey={formKey}>
      <EditFormLayoutInner
        formKey={formKey}
        schema={schema}
        defaultValues={defaultValues}
        apiRoute={apiRoute}
        item={item}
        titles={titles}
        config={config}
      >
        {children}
      </EditFormLayoutInner>
    </FormSettingsProvider>
  );
}

function EditFormLayoutInner({ formKey, schema, defaultValues, apiRoute, item, children, titles, config }) {
  const { isCn } = useContext(LanguageContext);
    const formState = useFormState();

  // Form box styles


  // Container styles


  /* ---------- form settings: admin-required fields ---------- */
  const { settings } = useFormSettings(formKey);
  const requiredNames = useMemo(
    () => requiredFieldsFromSettings(schema, settings),
    [schema, settings]
  );
  const effectiveSchema = useMemo(() => applyRequired(schema, requiredNames), [schema, requiredNames]);

  const form = useForm({
    resolver: zodResolver(effectiveSchema),
    defaultValues: item ? defaultValues(item, isCn) : {},
    mode: "onSubmit",
  });

  useLiveZodResolver(form, effectiveSchema);

  /* ---------- universal label helper ---------- */
  const getLabel = useCallback(
    (key) => createLabelResolver(config, isCn, getSystemLabel)(key),
    [config, isCn]
  );

  // Update form values when item changes
  useEffect(() => {
    if (item) {
      const newDefaultValues = defaultValues(item, isCn);
      form.reset(newDefaultValues);
    }
  }, [item, isCn, form, defaultValues]);

  const handleSubmit = useCallback(
    (...args) => createEditSubmitHandler(formState, form, item, apiRoute)(...args),
    [formState, form, item, apiRoute]
  );

  const watched = useWatch({ control: form.control }) || {};
  if (!validateEditItem(item)) {
    return <DataNotFound />;
  }

  // Live stats for the header: count leaf values, ignore system keys.
  const { filled, total } = countFilled(watched);
  const coverUrl = watched.cover_img_url || watched.img_url || "";
  const listHref = "/manager/" + String(apiRoute || "").replace(/^\/api\//, "").split("/")[0];
  const heading = item?.title || item?.name || item?.tag_en || (isCn ? titles.cn : titles.en);
  const recordNo = formatRecordNo(item);

  const dirtyNames = Object.keys(form.formState.dirtyFields || {});
  const stateText = dirtyNames.length
    ? (isCn ? `${dirtyNames.length} 项未保存` : `${dirtyNames.length} unsaved change${dirtyNames.length > 1 ? "s" : ""}`)
    : (isCn ? "全部已保存" : "All changes saved");

  const discardAll = () => {
    form.reset(defaultValues(item, isCn));
    formState.reset?.();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ManagerCreateEditFormLayout
        title={heading}
        eyebrow={["№ " + String(item?.order?.year || item?.year || "—"), titles[isCn ? "cn" : "en"], isCn ? "信息表单" : "Information form"]}
        backHref={listHref}
        backLabel={titles[isCn ? "cn" : "en"]}
        recordNo={recordNo}
        stats={[
          { value: filled + "/" + total, label: isCn ? "字段已填" : "Fields filled" },
          { value: coverUrl ? (isCn ? "有" : "Yes") : "—", label: isCn ? "封面" : "Cover" },
          { value: String(watched.language || (isCn ? "CN" : "EN")).toUpperCase(), label: isCn ? "语言" : "Language" },
        ]}
        state={stateText}
        dirty={dirtyNames.length > 0}
        saving={formState.state.isSubmitting}
        isCn={isCn}
        onDiscard={discardAll}
      >
        <FormAlert {...formState.state} />
        {children({ form, getLabel, disabled: formState.state.isSubmitting })}
      </ManagerCreateEditFormLayout>
    </form>
  );
}