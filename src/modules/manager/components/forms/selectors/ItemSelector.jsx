// components/forms/selectors/ItemSelector.jsx
//
// Generic enum selector: label + dropdown, used for object-array subfields.
// Previously antd Select; now MUI so the admin forms share one component library.
// Both branches (react-hook-form and controlled) render through one helper, so the
// clearing / disabled / label behaviour cannot drift between them.
import React from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { Controller } from "react-hook-form";
import useFont from "@/hooks/useFont";

/**
 * 通用枚举选择器
 * @param {Object} props
 * @param {string} props.name          字段名（form 用）
 * @param {Array<{label:string,value:string}>} props.options 下拉选项
 * @param {import("react-hook-form").Control} [props.control]  有则走 RHF，无则受控
 * @param {string|number} [props.value]   受控值（control 不存在时生效）
 * @param {Function} [props.onChange]     受控回调
 * @param {Function} [props.getLabel]     翻译函数
 * @param {boolean} [props.disabled]
 * @param {Object} [props.colors]         {text,background,border}
 * @param {Function} [props.onFieldChange] 选中后额外回调
 */
const ItemSelector = ({
  name,
  options = [],
  control,
  value,
  onChange,
  getLabel,
  disabled,
  onFieldChange,
  ...registerProps
}) => {
  const { style: labelFontStyle, labelFontFamily } = useFont();
  const fontForInput = labelFontStyle?.fontFamily || labelFontFamily;

  const labelNode = (
    <label
      className="form-label"
      style={{
        color: "var(--color-fg)",
        fontFamily: labelFontFamily,
        fontSize: "var(--font-size-base)",
        fontWeight: 500,
      }}
    >
      {getLabel ? getLabel(name) : name}
    </label>
  );

  /** One control for both branches: no behavioural drift. */
  const renderSelect = ({ current, commit, blur }) => (
    <TextField
      select
      fullWidth
      size="small"
      id={name}
      name={name}
      value={current ?? ""}
      disabled={disabled}
      onChange={(event) => commit(event.target.value)}
      onBlur={blur}
      onTouchEnd={(e) => e.stopPropagation()}
      sx={{
        mt: 1,
        "& .MuiOutlinedInput-root": {
          borderRadius: "8px",
          fontFamily: fontForInput,
          color: "var(--color-fg)",
          backgroundColor: "var(--color-bg)",
        },
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--color-border)" },
      }}
      SelectProps={{ displayEmpty: true }}
    >
      <MenuItem value="">
        <em style={{ fontStyle: "normal", opacity: 0.6 }}>
          {getLabel ? getLabel(name) : name}
        </em>
      </MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} style={{ fontFamily: fontForInput }}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );

  // 如果传了 control → 走 React-Hook-Form
  if (control) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div style={{ marginBottom: 16 }} onTouchEnd={(e) => e.stopPropagation()}>
            {labelNode}
            {renderSelect({
              current: field.value,
              commit: (next) => {
                field.onChange(next);
                onFieldChange?.(name);
              },
              blur: field.onBlur,
            })}
          </div>
        )}
      />
    );
  }

  // 受控/非受控模式
  return (
    <div style={{ marginBottom: 16 }} onTouchEnd={(e) => e.stopPropagation()}>
      {labelNode}
      {renderSelect({
        current: value,
        commit: (next) => {
          onChange?.(next);
          registerProps.onChange?.(next);
          onFieldChange?.(name);
        },
      })}
    </div>
  );
};

export default ItemSelector;
