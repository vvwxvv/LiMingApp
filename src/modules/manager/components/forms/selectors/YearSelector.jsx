import React from "react";
// components/forms/selectors/YearSelector.jsx
//
// Year picker: 1980 → current year, newest first. Previously antd Select with
// showSearch; now MUI Autocomplete, which gives the same type-to-filter behaviour
// and, when allowCustomInput is on, lets the user type a year that is not listed.
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Controller } from "react-hook-form";
import useFont from "@/hooks/useFont";

/**
 * YearSelector — single-value year dropdown (1980 → current year).
 *
 * Picking another year replaces the current one (it used to run in antd tags mode,
 * which turned the value into a chip you had to remove first).
 */
const YearSelector = ({
  form,
  name = "year",
  value,
  onChange,
  disabled,
  getLabel,
  onFieldChange,
  startYear = 1980,
  endYear = new Date().getFullYear(),
  placeholder,
  isCn = false,
  allowCustomInput = false,
  allowClear = true,
  ...registerProps
}) => {
  const { inputFontFamily, labelFontFamily } = useFont();

  const yearOptions = React.useMemo(() => {
    const years = [];
    for (let year = endYear; year >= startYear; year--) years.push(String(year));
    return years;
  }, [startYear, endYear]);

  const labelText = getLabel ? getLabel("year", isCn) : isCn ? "年份" : "Year";
  const placeholderText =
    placeholder ||
    (getLabel ? getLabel("yearPlaceholder", isCn) : null) ||
    (isCn ? "选择年份" : "Select year");

  /** One control for both branches: clear / disabled / search behave alike. */
  const renderControl = ({ current, commit, blur }) => (
    <Autocomplete
      freeSolo={allowCustomInput}
      disableClearable={!allowClear}
      options={yearOptions}
      value={current ? String(current) : null}
      onChange={(_, next) => commit(next ? String(next) : "")}
      onInputChange={(_, next, reason) => {
        if (!allowCustomInput || reason !== "input") return;
        commit(next ? String(next) : "");
      }}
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
              color: "var(--color-fg)",
              backgroundColor: "var(--color-bg)",
            },
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border)" },
          }}
        />
      )}
    />
  );

  const labelNode = (
    <label
      className="form-label"
      style={{
        color: "var(--color-fg)",
        fontFamily: labelFontFamily,
        fontSize: "var(--font-size-base)",
        fontWeight: 500,
        display: "block",
        marginBottom: "8px",
      }}
    >
      {labelText}
    </label>
  );

  if (form) {
    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <div style={{ marginBottom: 16 }} onTouchEnd={(e) => e.stopPropagation()}>
            {labelNode}
            {renderControl({
              current: field.value,
              commit: (next) => {
                field.onChange(next);
                onFieldChange?.("year");
              },
              blur: field.onBlur,
            })}
          </div>
        )}
      />
    );
  }

  return (
    <div style={{ marginBottom: 16 }} onTouchEnd={(e) => e.stopPropagation()}>
      {labelNode}
      {renderControl({
        current: value,
        commit: (next) => {
          onChange?.(next);
          registerProps.onChange?.(next);
          onFieldChange?.("year");
        },
      })}
    </div>
  );
};

export default YearSelector;
