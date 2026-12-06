// components/forms/fields/FormSelectField.jsx
//
// Single-select field for the form system. Previously antd Select; now MUI so the
// admin forms use one component library. The external props are unchanged, so the
// call site (TabbedFormManager) did not have to move.
import React from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { Controller } from "react-hook-form";
import FormField from "./FormField";

/**
 * Reusable SelectField component for forms.
 *
 * `allowClear` becomes an explicit empty option (predictable: the field can always
 * be returned to "unset"), and `mode="multiple"` maps to MUI multiple selection.
 */
const FormSelectField = ({
  name,
  label,
  placeholder,
  control,
  error,
  options = [],
  disabled = false,
  loading = false,
  allowClear = true,
  colors,
  labelFontFamily,
  inputFontFamily,
  inputStyles,
  onChange,
  onBlur,
  mode,
}) => {
  const multiple = mode === "multiple";
  const emptyLabel = placeholder || label || "";

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormField label={label} name={name} error={error} colors={colors} labelFontFamily={labelFontFamily}>
          <TextField
            select
            fullWidth
            size="small"
            id={name}
            name={field.name}
            inputRef={field.ref}
            value={field.value ?? (multiple ? [] : "")}
            onChange={(event) => {
              const next = event.target.value;
              field.onChange(next);
              onChange?.(next);
            }}
            onBlur={() => {
              field.onBlur();
              onBlur?.();
            }}
            disabled={disabled || loading}
            sx={{ width: "100%", ...inputStyles }}
            SelectProps={{
              multiple,
              displayEmpty: true,
              sx: { fontFamily: inputFontFamily, color: "var(--color-fg)" },
            }}
            InputProps={{
              sx: {
                borderRadius: 0,
                fontFamily: inputFontFamily,
                color: "var(--color-fg)",
                backgroundColor: "var(--color-bg)",
              },
            }}
          >
            {allowClear && !multiple ? (
              <MenuItem value="">
                <em style={{ fontStyle: "normal", opacity: 0.6 }}>{emptyLabel}</em>
              </MenuItem>
            ) : null}
            {options.map((option) => (
              <MenuItem
                key={option.id || option.value}
                value={option.value}
                style={{ color: "var(--color-fg)", fontFamily: inputFontFamily }}
              >
                {option.displayLabel || option.label || option.value}
              </MenuItem>
            ))}
          </TextField>
        </FormField>
      )}
    />
  );
};

export default FormSelectField;
