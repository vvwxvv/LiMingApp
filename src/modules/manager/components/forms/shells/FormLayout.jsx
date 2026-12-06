"use client";

import React, { useContext, useEffect, useMemo, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";


import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import { useFormState } from "@/hooks/useFormState";
import { useFormSubmission } from "@/hooks/useFormSubmission";
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";
import FormAlert from "@/components/alerts/FormAlert";

import {
  createLabelResolver,
  
} from "@/modules/manager/utils/forms/FormLayoutUtils";
import ManagerCreateEditFormLayout, { countFilled } from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";
import { FormSettingsProvider, useFormSettings } from "@/modules/manager/components/forms/settings/FormSettingsContext";
import { resolveFormKey } from "@/modules/manager/components/forms/settings/formKey";
import { applyRequired, requiredFieldsFromSettings } from "@/modules/manager/components/forms/settings/applyRequired";
import { useLiveZodResolver } from "@/modules/manager/components/forms/settings/useLiveZodResolver";

const DEBUG_SHELL = {
  log: (section, message, data) => {
    const timestamp = new Date().toISOString().split('T')[1];
    console.debug(`[${timestamp}] [FormLayout:${section}]  ${message}`, data || "");
  },
  error: (section, message, error) => {
    const timestamp = new Date().toISOString().split('T')[1];
    console.error(`[${timestamp}] [FormLayout:${section}]  ERROR: ${message}`, error);
  },
};

export default function FormLayout({ schema, defaultValues, config, children }) {
  const formKey = resolveFormKey(config, config?.api?.endpoints?.create || config?.apiRoute);
  return (
    <FormSettingsProvider formKey={formKey}>
      <FormLayoutInner
        formKey={formKey}
        schema={schema}
        defaultValues={defaultValues}
        config={config}
      >
        {children}
      </FormLayoutInner>
    </FormSettingsProvider>
  );
}

function FormLayoutInner({ formKey, schema, defaultValues, config, children }) {
  const { isCn } = useContext(LanguageContext);
  const { isMobile } = useContext(DeviceContext);
  const appFormState = useFormState();

  DEBUG_SHELL.log("INIT", "FormLayout component mounted", {
    hasSchema: !!schema,
    hasDefaultValues: !!defaultValues,
    isMobile: isMobile,
    defaultValuesKeys: defaultValues ? Object.keys(defaultValues) : [],
    appFormStateKeys: appFormState ? Object.keys(appFormState) : [],
  });

  // Memoized styles






  /* ---------- form setup ---------- */
  // Required fields are a *setting*, not part of the entity's zod schema (which
  // keeps everything optional for legacy rows). Layer them on at runtime.
  const { settings } = useFormSettings(formKey);
  const requiredNames = useMemo(() => requiredFieldsFromSettings(schema, settings), [schema, settings]);
  const effectiveSchema = useMemo(() => applyRequired(schema, requiredNames), [schema, requiredNames]);

  const form = useForm({
    resolver: zodResolver(effectiveSchema),
    defaultValues,
    mode: "onChange",
    reValidateMode: "onChange",
  });

  // UI language toggle → default the record language to match (create forms),
  // unless the editor already picked something else or an existing record
  // carries its own language. The dropdown stays usable afterwards.
  const prevUiLangRef = useRef(isCn ? "CN" : "EN");
  useEffect(() => {
    const next = isCn ? "CN" : "EN";
    const prev = prevUiLangRef.current;
    if (prev === next) return;
    prevUiLangRef.current = next;
    if (typeof form?.getValues !== "function" || typeof form?.setValue !== "function") return;
    const current = String(form.getValues("language") ?? "").toUpperCase();
    if (!current || current === prev) {
      form.setValue("language", next, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [isCn, form]);

  useLiveZodResolver(form, effectiveSchema);

  const formState = form.formState;

  DEBUG_SHELL.log("FORM_SETUP", "Form initialized with React Hook Form state", {
    hasForm: !!form,
    formStateKeys: formState ? Object.keys(formState) : [],
    isDirty: formState?.isDirty,
    isValid: formState?.isValid,
    errors: formState?.errors ? Object.keys(formState.errors) : [],
  });

 // FIX: Trigger validation after mount to update isValid state
  useEffect(() => {
    const validateForm = async () => {
      const isValid = await form.trigger();
      DEBUG_SHELL.log("INITIAL_VALIDATION", "Form validated on mount", {
        isValid,
        errors: Object.keys(form.formState.errors || {}),
      });
    };
    validateForm();
  }, [form]);

  /* ---------- universal label helper ---------- */
  const getLabel = React.useCallback(
    (key) => createLabelResolver(config, isCn, getSystemLabel)(key),
    [config, isCn]
  );

  const { handleSubmit, isSubmitting } = useFormSubmission(
    form,
    appFormState,
    getLabel,
    config
  );

  DEBUG_SHELL.log("SUBMISSION", "useFormSubmission hook initialized", {
    hasHandleSubmit: !!handleSubmit,
    isSubmitting,
    formStateRHF: {
      isDirty: formState?.isDirty,
      isValid: formState?.isValid,
      isSubmitting: formState?.isSubmitting,
    },
  });

  /* ---------- language switch reset ---------- */
  useEffect(() => {
    if (isSubmitting) return;
    const raw = form.getValues();
    
    const resetValues = {
      ...defaultValues,
      ...raw,
    };
    
    form.reset(resetValues);
    DEBUG_SHELL.log("LANGUAGE_RESET", "Form reset on language change", {
      isCn,
      resetValues,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCn, isSubmitting]);

  /* ---------- watched values ---------- */
  const watchedValues = useWatch({ control: form.control });

  /* ---------- field change helper ---------- */
  const onFieldChange = (fieldName) => {
    appFormState.clearError?.();
    DEBUG_SHELL.log("FIELD_CHANGE_HELPER", `Field changed: ${fieldName}`);
  };

  DEBUG_SHELL.log("RENDER_SHELL", "About to render children", {
    hasChildren: !!children,
    isMobile: isMobile,
    formStateRHF: {
      isDirty: formState?.isDirty,
      isValid: formState?.isValid,
      isSubmitting: formState?.isSubmitting,
      errors: formState?.errors ? Object.keys(formState.errors) : [],
    },
  });

  // Same header + dock as the edit forms, so create and edit read as one product.
  const watched = useWatch({ control: form.control }) || {};
  const { filled, total } = countFilled(watched);
  const coverUrl = watched.cover_img_url || watched.img_url || "";
  const titleOf = (value) => (typeof value === "object" ? value?.[isCn ? "cn" : "en"] : value);
  // Bilingual fallback names for the common collections, so a CN form does
  // not render "新建 Exhibition". A config can still override with
  // config.schemaName / config.title.
  const ITEM_NAMES = {
    artwork: { en: "Artwork", cn: "作品" },
    exhibition: { en: "Exhibition", cn: "展览" },
    event: { en: "Event", cn: "活动" },
    image: { en: "Image", cn: "图片" },
    writing: { en: "Writing", cn: "文章" },
    series: { en: "Series", cn: "系列" },
    video: { en: "Video", cn: "视频" },
    web: { en: "Web", cn: "网页" },
    about: { en: "About", cn: "关于" },
    bibliography: { en: "Bibliography", cn: "文献" },
    resume: { en: "Resume", cn: "简历" },
    enquire: { en: "Enquiry", cn: "咨询" },
  };
  const itemKey = config?.itemUrl ? String(config.itemUrl) : "";
  const itemFallbackName = itemKey
    ? (ITEM_NAMES[itemKey]?.[isCn ? "cn" : "en"] || (isCn ? itemKey : itemKey.charAt(0).toUpperCase() + itemKey.slice(1)))
    : "";
  const schemaName =
    titleOf(config?.schemaName) ||
    titleOf(config?.title) ||
    titleOf(config?.labels?.title) ||
    itemFallbackName ||
    (isCn ? "记录" : "Record");
  const heading = schemaName ? (isCn ? "新建 " : "New ") + schemaName : (isCn ? "新建记录" : "New record");
  const endpoint = String(config?.api?.endpoints?.create || config?.apiRoute || "/api").replace(/^\/api\//, "").split("/")[0];
  const listHref = config?.routes?.list || "/manager/" + endpoint;
  const dirtyNames = Object.keys(form.formState.dirtyFields || {});

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ManagerCreateEditFormLayout
        title={heading}
        eyebrow={[]}
        backHref={listHref}
        backLabel={titleOf(config?.title) || (isCn ? "返回" : "Back")}
        stats={[
          { value: filled + "/" + total, label: isCn ? "字段已填" : "Fields filled" },
          { value: coverUrl ? (isCn ? "有" : "Yes") : "—", label: isCn ? "封面" : "Cover" },
          { value: String(watched.language || (isCn ? "CN" : "EN")).toUpperCase(), label: isCn ? "语言" : "Language" },
        ]}
        state={dirtyNames.length
          ? (isCn ? dirtyNames.length + " 项未保存" : dirtyNames.length + " unsaved change" + (dirtyNames.length > 1 ? "s" : ""))
          : (isCn ? "没有修改" : "No changes")}
        dirty={dirtyNames.length > 0}
        saving={isSubmitting}
        isCn={isCn}
        onDiscard={() => form.reset(defaultValues)}
        submitLabel={getSystemLabel("submitButton", isCn)}
      >
        <FormAlert
          successMessage={appFormState.state?.successMessage}
          errorMessage={appFormState.state?.errorMessage}
          showSuccessPopup={appFormState.state?.showSuccessPopup}
          getLabel={getLabel}
        />
        {children({
          form,
          formState,
          isSubmitting,
          watchedValues,
          getLabel,
          onFieldChange,
        })}
      </ManagerCreateEditFormLayout>
    </form>
  );
}

