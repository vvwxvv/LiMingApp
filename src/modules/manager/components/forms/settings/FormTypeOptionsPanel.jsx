"use client";

/**
 * Type options for ONE form — the per-entity dropdown list used by that form's
 * `type` field.
 *
 * Moved here from Site Meta: a list of artwork types belongs to the artwork
 * form, not to the site's global settings. Stored in the Meta document at
 * `meta.formTypes[formKey]` (same place as before, same shape), so existing
 * values keep working.
 */

import React, { useEffect, useMemo, useState } from 'react';
import Button from "@mui/material/Button";
import useSiteMeta from '@/hooks/useSiteMeta';
import { FORM_TYPE_OPTIONS } from '@/utils/siteMetaDefaults';

const T = (isCn, en, cn) => (isCn ? cn : en);

const toClean = (option = {}) => ({
  label_en: String(option.label_en ?? option.value ?? '').trim(),
  label_cn: String(option.label_cn ?? option.label_en ?? option.value ?? '').trim(),
});

const inputStyle = {
  width: '100%',
  border: 0,
  borderBottom: '1px solid var(--hairline-mid)',
  background: 'transparent',
  padding: '5px 0',
  fontSize: "var(--font-size-fine)",
  outline: 'none',
};

export default function FormTypeOptionsPanel({ formKey, isCn }) {
  const { meta, save, saving } = useSiteMeta();
  const [list, setList] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const storedKey = meta?.formTypes?.[formKey];

  useEffect(() => {
    if (!formKey) return;
    const stored = Array.isArray(storedKey) ? storedKey : null;
    const fallback = Array.isArray(FORM_TYPE_OPTIONS?.[formKey]) ? FORM_TYPE_OPTIONS[formKey] : [];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load list from stored/fallback
    setList((stored && stored.length ? stored : fallback).map((option) => ({
      label_en: option.label_en ?? option.value ?? '',
      label_cn: option.label_cn ?? '',
    })));
    setDirty(false);
  }, [formKey, storedKey]);

  const update = (index, patch) => {
    setList((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    setDirty(true);
    setSaved(false);
  };

  const remove = (index) => {
    setList((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
    setSaved(false);
  };

  const add = () => {
    setList((prev) => [...prev, { label_en: '', label_cn: '' }]);
    setDirty(true);
    setSaved(false);
  };

  const submit = async () => {
    setError(null);
    try {
      const cleaned = list
        .map(toClean)
        .filter((option) => option.label_en || option.label_cn);
      await save({
        ...(meta || {}),
        formTypes: { ...(meta?.formTypes || {}), [formKey]: cleaned },
      });
      setDirty(false);
      setSaved(true);
    } catch (err) {
      setError(err?.message || 'Save failed');
    }
  };

  const hint = useMemo(
    () =>
      T(
        isCn,
        'Values offered by this form’s “type” dropdown. Editing here only affects this form.',
        '这个表单的 type 下拉选项，只影响当前表单。'
      ),
    [isCn]
  );

  if (!formKey) return null;

  return (
    <div>
      <div style={{ fontSize: "var(--font-size-xs-plus)", opacity: 0.6, lineHeight: 1.6, marginBottom: 16 }}>{hint}</div>

      {list.length === 0 ? (
        <div style={{ fontSize: "var(--font-size-sm)", opacity: 0.5, marginBottom: 12 }}>
          {T(isCn, 'No options yet.', '还没有选项。')}
        </div>
      ) : null}

      {list.map((option, index) => (
        <div key={index} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 12 }}>
          <input
            style={inputStyle}
            aria-label={T(isCn, `Option ${index + 1} English label`, `选项 ${index + 1} 英文名`)}
            value={option.label_en}
            placeholder="English"
            onChange={(e) =>
              update(index, {
                label_en: e.target.value,
                label_cn: option.label_cn || e.target.value,
              })
            }
          />
          <input
            style={inputStyle}
            aria-label={T(isCn, `Option ${index + 1} Chinese label`, `选项 ${index + 1} 中文名`)}
            value={option.label_cn}
            placeholder="中文"
            onChange={(e) => update(index, { label_cn: e.target.value })}
          />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label={T(isCn, 'Remove', '删除')}
            style={{
              border: 0,
              background: 'none',
              cursor: 'pointer',
              fontSize: "var(--font-size-base)",
              lineHeight: 1,
              opacity: 0.7,
              padding: '4px 2px',
            }}
          >
            ×
          </button>
        </div>
      ))}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
        <Button size="small" variant="text" onClick={add} sx={{ fontSize: "var(--font-size-sm)", textTransform: "none" }}>
          + {T(isCn, 'Add option', '添加选项')}
        </Button>
        <Button
          size="small"
          disabled={!dirty || saving}
          onClick={submit}
          style={{
            background: 'var(--color-bg)',
            border: '1px solid var(--color-fg)',
            fontSize: "var(--font-size-sm)",
          }}
        >
          {T(isCn, 'Save', '保存')}
        </Button>
        {saved && !dirty ? <span style={{ fontSize: "var(--font-size-xs)", color: 'var(--color-success)' }}>{T(isCn, 'Saved', '已保存')}</span> : null}
        {error ? <span style={{ fontSize: "var(--font-size-xs)", color: 'var(--color-danger)' }}>{error}</span> : null}
      </div>
    </div>
  );
}
