import React, { useMemo } from "react";
// components/forms/selectors/OrderSelector.jsx
//
// Order picker: 1..maxOrder (or caller-supplied options). Previously antd Select
// with showSearch; now MUI Autocomplete so typing "12" jumps to 12 in a 100-item
// list without scrolling. Both branches share one control.
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Controller } from "react-hook-form";
import useFont from "@/hooks/useFont";

/**
 * maxOrder  : highest number that should appear in the list (default 100)
 * options   : optional explicit list; if omitted we build 1..maxOrder.
 */
const OrderSelector = ({
  label,
  form,
  disabled,
  getLabel,
  onFieldChange,
  labelFontFamily,
  maxOrder = 100,
  options: userOptions,
  name = "order",
  isCn = false,
}) => {
  const { inputFontFamily, labelFontFamily: fontFamily } = useFont();

  const optionValues = useMemo(() => {
    if (userOptions?.length) return userOptions.map((option) => String(option.value ?? option));
    return Array.from({ length: maxOrder }, (_, index) => String(index + 1));
  }, [userOptions, maxOrder]);

  const placeholderText = getLabel
    ? getLabel("orderPlaceholder", isCn)
    : isCn ? "选择排序" : "Select order...";

  const text = "var(--color-fg)";

  /** One control for both branches: clear / disabled / typing behave alike. */
  const renderControl = ({ current, commit, blur }) => (
    <Autocomplete
      disableClearable={false}
      options={optionValues}
      value={current ? String(current) : null}
      onChange={(_, next) => commit(next ? String(next) : "")}
      disabled={disabled}
      size="small"
      sx={{ width: "100%" }}
      renderInput={(params) => (
        <TextField
          {...params}
          id={name}
          name={name}
          placeholder={placeholderText}
          onBlur={blur}
          onTouchEnd={(e) => e.stopPropagation()}
          sx={{
            "& .MuiInputBase-root": {
              borderRadius: "8px",
              fontFamily: inputFontFamily,
              color: text,
              backgroundColor: "var(--color-bg)",
            },
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border)" },
          }}
        />
      )}
    />
  );

  const labelNode = (
    <div style={{ marginBottom: "8px", display: "flex", alignItems: "center" }}>
      <label
        className="form-label"
        style={{
          color: text,
          fontFamily: labelFontFamily || fontFamily,
          fontSize: "var(--font-size-base)",
          fontWeight: 500,
          minWidth: "0px",
        }}
      >
        {label}
      </label>
      <span style={{ color: text, fontFamily: labelFontFamily || fontFamily, fontSize: "var(--font-size-base)", marginLeft: "8px" }}>
        |
      </span>
    </div>
  );

  // With react-hook-form
  if (form) {
    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <div style={{ marginBottom: "16px" }} onTouchEnd={(e) => e.stopPropagation()}>
            {labelNode}
            {renderControl({
              current: field.value,
              commit: (next) => {
                field.onChange(next);
                onFieldChange?.("order");
              },
              blur: field.onBlur,
            })}
          </div>
        )}
      />
    );
  }

  return (
    <div style={{ marginBottom: "16px" }} onTouchEnd={(e) => e.stopPropagation()}>
      {labelNode}
      {renderControl({
        current: null,
        commit: (next) => onFieldChange?.("order", next),
      })}
    </div>
  );
};

export default OrderSelector;
