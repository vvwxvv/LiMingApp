/* BatchEditCell.jsx — cell editing primitives (editable cell + column builder). Consolidated from 2 files. */

"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { TextField, Typography, Box, Grow, Zoom, Avatar, IconButton, Chip, Tooltip } from "@mui/material";
import { Check, X, Plus, Trash2 } from "lucide-react";
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";
import { resolveFieldLabel } from "@/modules/manager/utils/batch_edit/fieldLabels";

// ============================================================
// BatchCellRenderer
// ============================================================
/**
 * BatchCellRenderer.jsx — the three cell shapes a batch-edit column can take,
 * as one function instead of ninety lines inside BatchEditLayout's useMemo.
 *
 * WHY  BatchEditLayout is the biggest shared file in the app and is frozen by
 *      the file-size gate. Pulling the renderers out keeps the layout readable
 *      and gives the three shapes one place to change.
 *
 * SHAPES
 *   arrayFields      string[] edited as blank-line-separated paragraphs
 *   multilineFields  long text edited in a textarea
 *   everything else  single line; empty renders the quiet CLICK_TO_EDIT hint
 *
 * USED  const ctx = { labelFontStyle, isCn, t, arrayFields, multilineFields };
 *       columns.map((col) => buildBatchColumn(col, ctx));
 */

/** The quiet "click to edit" placeholder every empty cell shows. */
const hint = (t, labelFontStyle) => (
  <span
    style={{
      color: "var(--fg-45)",
      fontStyle: "italic",
      display: "inline-block",
      minWidth: "60px",
      minHeight: "20px",
      ...labelFontStyle,
    }}
  >
    {t.CLICK_TO_EDIT}
  </span>
);

/** Paragraph preview: first two lines, then an ellipsis. */
const paragraphPreview = (value) => {
  const lines = String(value).split("\n");
  return lines.slice(0, 2).join("\n") + (lines.length > 2 ? "\u2026" : "");
};

function buildBatchColumn(column, ctx) {
  const { labelFontStyle = {}, isCn, t, arrayFields, multilineFields } = ctx;
  // React keys must be passed to JSX directly, never spread in with the rest.
  const cellKey = (row, col, cellValue) => `${row.id}-${col.field}-${cellValue}`;
  const cellProps = (row, col, cellValue) => ({
    value: cellValue,
    type: col.type,
    options: col.options,
    labelFontStyle,
    isCn,
    column: col,
  });

  if (arrayFields?.includes(column.field)) {
    return {
      ...column,
      fieldType: "multiline",
      renderCell: (row, col, onCellUpdate) => {
        const value = Array.isArray(row[col.field])
          ? row[col.field].join("\n\n")
          : row[col.field] || "";
        return (
          <EditableCell
            key={cellKey(row, col, value)}
            {...cellProps(row, col, value)}
            fieldType="multiline"
            onSave={(next) =>
              onCellUpdate(
                row.id,
                col.field,
                next.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
              )
            }
            renderDisplay={(shown) => {
              const val = shown !== undefined ? shown : value;
              return val && String(val).trim() ? (
                <span style={{ whiteSpace: "pre-line", ...labelFontStyle }}>
                  {paragraphPreview(val)}
                </span>
              ) : (
                hint(t, labelFontStyle)
              );
            }}
          />
        );
      },
    };
  }

  if (multilineFields?.includes(column.field)) {
    return {
      ...column,
      fieldType: "multiline",
      renderCell: (row, col, onCellUpdate) => {
        const value = row[col.field] || "";
        return (
          <EditableCell
            key={cellKey(row, col, value)}
            {...cellProps(row, col, value)}
            fieldType="multiline"
            onSave={(next) => onCellUpdate(row.id, col.field, next)}
            renderDisplay={(shown) => {
              const val = shown !== undefined ? shown : value;
              return val && String(val).trim() ? (
                <span style={{ whiteSpace: "pre-line", ...labelFontStyle }}>{val}</span>
              ) : (
                hint(t, labelFontStyle)
              );
            }}
          />
        );
      },
    };
  }

  return {
    ...column,
    renderCell: (row, col, onCellUpdate) => {
      const raw = row[col.field];
      const value = Array.isArray(raw) ? raw.join("; ") : raw || "";
      return (
        <EditableCell
          key={cellKey(row, col, value)}
          {...cellProps(row, col, value)}
          fieldType={col.fieldType}
          onSave={(next) => onCellUpdate(row.id, col.field, next)}
          renderDisplay={(shown) => {
            const val = shown !== undefined ? shown : value;
            if (val !== undefined && val !== null && String(val).trim() !== "") {
              return <span style={labelFontStyle}>{String(val)}</span>;
            }
            return hint(t, labelFontStyle);
          }}
        />
      );
    },
  };
}

// ============================================================
// EditableCell
// ============================================================

function EditableCell({ 
  value, 
  onSave, 
  type = "text", 
  options = [], 
  fieldType = "string",
  renderDisplay,
  labelFontStyle = {},
  isCn = false,
  column = {}
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const [arrayItems, setArrayItems] = useState([]);

  // Sync editValue from value only when value changes (and not mid-edit);
  // handleCancel already resets it explicitly, so no effect is needed.
  if (prevValue !== value) {
    setPrevValue(value);
    if (!isEditing) setEditValue(value);
  }
  const inputRef = useRef(null);
  const textColor = "var(--color-fg)";
  const placeholderColor = "var(--fg-45)";
  const borderColor = "var(--hairline)";
  const hoverBg = "var(--surface-1)"; // the only "editable" affordance
  const shown = String(value ?? "").startsWith("1970-01-01T00:00:00") ? "" : value; // 1970 epoch = "no date"

  // Smart array detection
  const isArrayField = useMemo(() => {
    return Array.isArray(value) || 
           fieldType === "array" || 
           type === "array" ||
           column?.isArray === true;
  }, [value, fieldType, type, column]);

  // Smart image detection
  const isImageField = useMemo(() => {
    return column?.field === 'cover_img_url' || 
           column?.field === 'image_url' ||
           column?.field === 'avatar_url' ||
           column?.field?.includes('img') ||
           column?.field?.includes('image') ||
           type === 'image';
  }, [column, type]);

  // Initialize array items when editing starts
  useEffect(() => {
    if (isEditing && isArrayField) {
      const items = Array.isArray(value) ? value : (value ? [value] : []);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize array items on edit start
      setArrayItems(items.length > 0 ? items : ['']);
    }
  }, [isEditing, isArrayField, value]);


  // Normalize options
  const normalizedOptions = useMemo(() => {
    return options.map((opt, index) => {
      if (typeof opt === 'string') {
        return { value: opt, label: opt };
      } else if (typeof opt === 'object' && opt !== null) {
        return {
          value: opt.value !== undefined ? String(opt.value) : `option-${index}`,
          label: opt.label !== undefined ? String(opt.label) : String(opt.value || `option-${index}`)
        };
      } else {
        return { value: `option-${index}`, label: `Option ${index + 1}` };
      }
    });
  }, [options]);

  const handleSave = () => {
    if (isArrayField) {
      const cleanedArray = arrayItems.filter(item => 
        item !== null && item !== undefined && item !== ''
      );
      if (onSave) onSave(cleanedArray.length > 0 ? cleanedArray : []);
    } else {
      if (onSave && editValue !== value) {
        onSave(editValue);
      }
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (isArrayField) {
      setArrayItems([]);
    } else {
      setEditValue(value);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !isArrayField) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  // Array management functions
  const handleArrayItemChange = (index, newValue) => {
    const newItems = [...arrayItems];
    newItems[index] = newValue;
    setArrayItems(newItems);
  };

  const handleAddArrayItem = () => {
    setArrayItems([...arrayItems, '']);
  };

  const handleRemoveArrayItem = (index) => {
    if (arrayItems.length > 1) {
      const newItems = arrayItems.filter((_, i) => i !== index);
      setArrayItems(newItems);
    }
  };

  // Render image display with responsive sizing
  const renderImageUrl = (url) => {
    if (!url) return <Typography variant="body2" sx={{ color: placeholderColor, ...labelFontStyle }}>-</Typography>;
    
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'flex-start', 
        width: '100%', 
        gap: 0.75,
        maxWidth: '100%',
        overflow: 'hidden'
      }}>
        <Avatar
          src={url}
          variant="rounded"
          sx={{ 
            width: '100%',
            maxWidth: 120,
            height: 'auto',
            aspectRatio: '1/1',
            border: '1px solid var(--hairline)',
            objectFit: 'cover'
          }}
        />
        <Typography 
          variant="caption" 
          sx={{ 
            color: textColor, 
            ...labelFontStyle,
            fontSize: "var(--font-size-3xs)",
            wordBreak: 'break-all',
            whiteSpace: 'normal',
            lineHeight: 1.3,
            maxWidth: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
        >
          {url}
        </Typography>
      </Box>
    );
  };

  // Render array display
  const renderArrayDisplay = (arrayValue) => {
    if (!arrayValue || (Array.isArray(arrayValue) && arrayValue.length === 0)) {
      return <Typography variant="body2" sx={{ color: placeholderColor, ...labelFontStyle }}>-</Typography>;
    }
    
    const displayArray = Array.isArray(arrayValue) ? arrayValue : [arrayValue];
    
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 0.5,
        width: '100%',
        maxWidth: '100%'
      }}>
        {displayArray.slice(0, 3).map((item, idx) => (
          <Chip
            key={idx}
            label={item || "(empty)"}
            size="small"
            sx={{
              fontSize: "var(--font-size-3xs)",
              height: '22px',
              maxWidth: '100%',
              '& .MuiChip-label': {
                px: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              },
              backgroundColor: "color-mix(in srgb, var(--color-fg) 8%, transparent)",
              color: textColor,
              ...labelFontStyle
            }}
          />
        ))}
        {displayArray.length > 3 && (
          <Typography 
            variant="caption" 
            sx={{ 
              color: placeholderColor, 
              fontSize: "var(--font-size-3xs)",
              fontStyle: 'italic',
              ml: 0.5
            }}
          >
            +{displayArray.length - 3} {isCn ? '更多' : 'more'}
          </Typography>
        )}
      </Box>
    );
  };

  // ── Hover hint: tells you this cell is editable, and what it is ──────────
  const fieldLabel = resolveFieldLabel(column, { getSystemLabel, isCn });
  const editHint = isCn ? `点击编辑 · ${fieldLabel}` : `Click to edit · ${fieldLabel}`;

  // Display Mode
  if (!isEditing) {
    return (
      <Tooltip title={editHint} placement="top" enterDelay={400} followCursor={false}>
      <Grow in={true} timeout={300}>
        <Box role="button" tabIndex={0} // image cells keep the click for their preview
          onClick={() => { if (!isImageField) setIsEditing(true); }} onDoubleClick={() => setIsEditing(true)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setIsEditing(true); } }}
          sx={{ 
            cursor: "pointer",
            padding: "8px",
            borderRadius: "6px",
            minHeight: "40px",
            display: "flex",
            alignItems: (isImageField || isArrayField) ? "flex-start" : "center",
            transition: "all 0.2s ease",
            width: '100%',
            maxWidth: '100%',
            overflow: 'hidden',
            "&:hover": {
              backgroundColor: hoverBg,
              transform: "scale(1.01)",
            }
          }}
        >
          {renderDisplay ? (
            renderDisplay(shown)
          ) : isImageField ? (
            renderImageUrl(value)
          ) : isArrayField ? (
            renderArrayDisplay(value)
          ) : (
            <Typography 
              variant="body2" 
              sx={{ 
                color: value ? textColor : placeholderColor, 
                ...labelFontStyle,
                wordBreak: 'break-word',
                whiteSpace: 'normal',
                lineHeight: 1.4,
                width: '100%'
              }}
            >
              {shown || "-"}
            </Typography>
          )}
        </Box>
      </Grow>
      </Tooltip>
    );
  }

  // Edit Mode - Array Field
  if (isArrayField) {
    return (
      <Zoom in={true} timeout={200}>
        <Box sx={{ 
          p: 1.5, 
          backgroundColor: "transparent",
          borderRadius: '8px',
          border: `1px solid ${borderColor}20`,
          width: '100%',
          maxWidth: '100%'
        }}>
          {arrayItems.map((item, index) => (
            <Box 
              key={index} 
              sx={{ 
                display: 'flex', 
                gap: 1, 
                mb: 1,
                alignItems: 'center'
              }}
            >
              <TextField
                size="small"
                value={item}
                onChange={(e) => handleArrayItemChange(index, e.target.value)}
                fullWidth
                placeholder={`${isCn ? '项目' : 'Item'} ${index + 1}`}
                InputProps={{ 
                  style: {
                    ...labelFontStyle,
                    fontSize: "var(--font-size-xs)"
                  }
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "&:hover fieldset": { borderColor: borderColor },
                    "&.Mui-focused fieldset": { borderColor: borderColor }
                  }
                }}
              />
              <IconButton
                size="small"
                onClick={() => handleRemoveArrayItem(index)}
                disabled={arrayItems.length === 1}
                sx={{
                  color: "var(--color-danger)",
                  opacity: arrayItems.length === 1 ? 0.3 : 1,
                  "&:hover": { 
                    backgroundColor: arrayItems.length === 1 ? 'transparent' : "color-mix(in srgb, var(--color-danger) 10%, transparent)" 
                  },
                }}
              >
                <Trash2 size={16} />
              </IconButton>
            </Box>
          ))}
          
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <IconButton
              size="small"
              onClick={handleAddArrayItem}
              sx={{
                color: borderColor,
                border: `1px solid ${borderColor}30`,
                borderRadius: '6px',
                "&:hover": { 
                  backgroundColor: hoverBg,
                  borderColor: borderColor
                },
              }}
            >
              <Plus size={16} />
            </IconButton>
            
            <Box sx={{ flex: 1 }} />
            
            <IconButton
              size="small"
              onClick={handleSave}
              sx={{
                color: "var(--color-success)",
                backgroundColor: "color-mix(in srgb, var(--color-success) 10%, transparent)",
                "&:hover": { backgroundColor: "color-mix(in srgb, var(--color-success) 20%, transparent)" },
              }}
            >
              <Check size={16} />
            </IconButton>
            <IconButton
              size="small"
              onClick={handleCancel}
              sx={{
                color: "var(--color-danger)",
                backgroundColor: "color-mix(in srgb, var(--color-danger) 10%, transparent)",
                "&:hover": { backgroundColor: "color-mix(in srgb, var(--color-danger) 20%, transparent)" },
              }}
            >
              <X size={16} />
            </IconButton>
          </Box>
        </Box>
      </Zoom>
    );
  }

  // Edit Mode - Select Field
  if (type === "select") {
    return (
      <Zoom in={true} timeout={200}>
        <TextField
          select
          size="small"
          value={editValue || ""}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          SelectProps={{ native: true }}
          fullWidth
          autoFocus
          inputRef={inputRef}
          InputProps={{ style: labelFontStyle }}
          sx={{
            "& .MuiOutlinedInput-root": {
              "&:hover fieldset": { borderColor: borderColor },
              "&.Mui-focused fieldset": { borderColor: borderColor }
            }
          }}
        >
          <option value="">{getSystemLabel('select', isCn)}</option>
          {normalizedOptions.map((opt, index) => (
            <option key={`${opt.value}-${index}`} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </TextField>
      </Zoom>
    );
  }

  // Edit Mode - Regular Text/Image URL Field
  return (
    <Zoom in={true} timeout={200}>
      <TextField
        size="small"
        value={editValue || ""}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        fullWidth
        autoFocus
        inputRef={inputRef}
        type={fieldType === "number" ? "text" : "text"}
        multiline={isImageField}
        minRows={isImageField ? 2 : 1}
        maxRows={isImageField ? 4 : 1}
        InputProps={{ 
          style: {
            ...labelFontStyle,
            fontSize: "var(--font-size-xs)",
            ...(isImageField && {
              wordBreak: 'break-all',
              whiteSpace: 'normal'
            })
          }
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            "&:hover fieldset": { borderColor: borderColor },
            "&.Mui-focused fieldset": { borderColor: borderColor }
          },
          "& .MuiInputBase-input": {
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }
        }}
      />
    </Zoom>
  );
}

export default EditableCell;
export { buildBatchColumn };
