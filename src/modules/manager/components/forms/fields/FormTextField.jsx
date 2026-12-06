// components/forms/fields/FormTextField.jsx
//
// Single-line / multiline text field for the form system. Previously antd
// Input / Input.TextArea; now MUI TextField, so every admin field is one library.
// The external props are unchanged.
import React from "react";
import MuiTextField from "@mui/material/TextField";
import { Controller } from "react-hook-form";
import FormField from "./FormField";

/**
 * Reusable TextField component for forms.
 *
 * `multiline` + `rows` map straight onto MUI. Styling stays inline (`inputStyles`)
 * so per-form overrides keep working exactly as before.
 */
const FormTextField = ({
  name,
  label,
  placeholder,
  control,
  error,
  disabled = false,
  multiline = false,
  rows = 1,
  colors,
  labelFontFamily,
  inputStyles,
  onChange,
  onBlur,
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <FormField label={label} name={name} error={error} colors={colors} labelFontFamily={labelFontFamily}>
        <MuiTextField
          id={name}
          name={field.name}
          inputRef={field.ref}
          value={field.value ?? ""}
          placeholder={placeholder || label}
          disabled={disabled}
          multiline={multiline}
          rows={multiline ? rows : undefined}
          onChange={(event) => {
            field.onChange(event.target.value);
            onChange?.(event);
          }}
          onBlur={(event) => {
            field.onBlur();
            onBlur?.(event);
          }}
          sx={{ width: "100%", ...inputStyles }}
        />
      </FormField>
    )}
  />
);

export default FormTextField;
