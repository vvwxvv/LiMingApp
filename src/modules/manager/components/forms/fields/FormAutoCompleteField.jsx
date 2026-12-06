// components/forms/fields/FormAutoCompleteField.jsx
//
// Free-text input WITH suggestions — used for fields whose value is a plain
// string but where we want to surface a managed list of options (e.g. the
// artwork "type" field, whose values are bilingual free text).
"use client";

import React from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Controller } from "react-hook-form";
import FormField from "./FormField";

const FormAutoCompleteField = ({
  name,
  label,
  placeholder,
  control,
  error,
  options = [],
  disabled = false,
  colors,
  labelFontFamily,
  inputStyles,
  onChange,
}) => {
  const acOptions = (options || []).map((option) => ({
    value: option.value ?? option.label,
    label: option.label ?? option.value,
  }));

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormField label={label} name={name} error={error} colors={colors} labelFontFamily={labelFontFamily}>
          <Autocomplete
            freeSolo
            options={acOptions}
            value={field.value ?? ""}
            onChange={(_, next) => {
              const value = typeof next === "string" ? next : next?.value ?? "";
              field.onChange(value);
              onChange?.(value);
            }}
            onInputChange={(_, next, reason) => {
              if (reason !== "input") return;
              field.onChange(next ?? "");
              onChange?.(next);
            }}
            disabled={disabled}
            sx={{ width: "100%" }}
            renderInput={(params) => (
              <TextField
                {...params}
                id={name}
                placeholder={placeholder || label}
                onBlur={field.onBlur}
                size="small"
                sx={inputStyles}
              />
            )}
          />
        </FormField>
      )}
    />
  );
};

export default FormAutoCompleteField;
