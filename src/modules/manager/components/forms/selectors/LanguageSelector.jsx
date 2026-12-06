"use client";
// components/forms/selectors/LanguageSelector.jsx
//
// Language picker for manager forms. Previously antd Select (with three antd-only
// props: getPopupContainer / listHeight / virtual, plus a .ant-select-* style
// block for compact mode). Now MUI, so the admin forms share one component library;
// compact mode is expressed with MUI sx instead of overriding antd internals.
import React from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { Controller } from "react-hook-form";
import useFont from "@/hooks/useFont";

// The stored value is the short code (EN / CN) — the label shows both so the
// dropdown reads clearly in either UI language.
export const languageOptions = [
  { value: "EN", label_en: "English (EN)", label_cn: "英文 (EN)" },
  { value: "CN", label_en: "Chinese (CN)", label_cn: "中文 (CN)" },
];

const LanguageSelector = ({
  form,
  value,
  onChange,
  disabled,
  getLabel,
  onFieldChange,
  isCn = false,
  name = "language",
  // `compact` = single-line label + dropdown, used in a form header row
  // (e.g. next to "Form settings") instead of a full-width stacked field.
  compact = false,
  // Compact mode can drop the "语言 |" label entirely (header row usage).
  showLabel = true,
  ...registerProps
}) => {
  const { inputFontFamily, labelFontFamily } = useFont();
  const text = "var(--color-fg)";

  const options = languageOptions
    .map((option) => ({ value: option.value, label: isCn ? option.label_cn : option.label_en }))
    .filter((option) => option.value && option.value.trim() !== "");

  const placeholder = getLabel
    ? getLabel("languagePlaceholder")
    : isCn ? "选择语言" : "Select language...";

  /** One control for both branches: clearing, disabled and sizing behave alike. */
  const renderControl = ({ current, commit, blur }) => (
    <TextField
      select
      size="small"
      id={name}
      name={name}
      value={current || ""}
      disabled={disabled}
      onChange={(event) => commit(event.target.value || "")}
      onBlur={blur}
      onTouchEnd={(e) => e.stopPropagation()}
      sx={{
        width: compact ? 104 : "100%",
        "& .MuiInputBase-root": {
          height: compact ? 28 : undefined,
          fontSize: compact ? 12 : undefined,
          borderRadius: "8px",
          fontFamily: inputFontFamily,
          color: text,
          backgroundColor: "var(--color-bg)",
        },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border)" },
        "& .MuiSelect-select": { textAlign: compact ? "center" : "left" },
      }}
      SelectProps={{
        displayEmpty: true,
        MenuProps: { PaperProps: { sx: { maxHeight: 256 } } },
      }}
    >
      <MenuItem value="">
        <em style={{ fontStyle: "normal", opacity: 0.6 }}>{placeholder}</em>
      </MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} style={{ fontFamily: inputFontFamily, color: text }}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );

  const labelNode =
    showLabel === false ? null : (
      <div style={{ marginBottom: compact ? 0 : "8px", display: "flex", alignItems: "center" }}>
        <label
          className="form-label"
          style={{
            color: text,
            fontFamily: labelFontFamily,
            fontSize: "var(--font-size-base)",
            fontWeight: 500,
            minWidth: "0px",
            whiteSpace: "nowrap",
          }}
        >
          {getLabel ? getLabel("language") : isCn ? "语言" : "Language"}
        </label>
        <span style={{ color: text, fontFamily: labelFontFamily, fontSize: "var(--font-size-base)", marginLeft: compact ? "6px" : "8px" }}>
          |
        </span>
      </div>
    );

  const rowStyle = {
    marginBottom: compact ? 0 : "16px",
    ...(compact ? { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } : null),
  };

  // With react-hook-form
  if (form) {
    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <div style={rowStyle} onTouchEnd={(e) => e.stopPropagation()}>
            {labelNode}
            {renderControl({
              current: field.value,
              commit: (next) => {
                field.onChange(next);
                onFieldChange?.("language");
              },
              blur: field.onBlur,
            })}
            {form.formState.errors?.[name] && (
              <div style={{ color: "var(--color-danger)", fontSize: "var(--font-size-sm)", marginTop: "4px", fontFamily: labelFontFamily }}>
                {form.formState.errors[name].message}
              </div>
            )}
          </div>
        )}
      />
    );
  }

  // Without react-hook-form
  return (
    <div style={{ marginBottom: "16px" }} onTouchEnd={(e) => e.stopPropagation()}>
      {labelNode}
      {renderControl({
        current: value,
        commit: (next) => {
          onChange?.(next);
          registerProps.onChange?.(next);
          onFieldChange?.("language");
        },
      })}
    </div>
  );
};

export default LanguageSelector;
