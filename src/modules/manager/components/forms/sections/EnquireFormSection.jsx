// EnquireFormSection.jsx — matches Prisma Enquire model
import React, { useContext } from 'react';

/* ---------- internal imports ---------- */
import { LanguageContext } from '@/components/contexts/LanguageContext';

/* ---------- reusable component ---------- */
import TabbedFormManager from '@/modules/manager/components/forms/managers/TabbedFormManager';


/* ---------- labels (kept with the section: one consumer) ---------- */
const ENQUIRE_FORM_LABELS = {
    tabs: {
      contact: { en: 'Contact Info', cn: '联系信息' },
      message: { en: 'Message Details', cn: '留言内容' },
      related: { en: 'Related Information', cn: '相关信息' },
      system: { en: 'System Info', cn: '系统信息' },
    },
    fields: {
      name: { en: 'Name', cn: '姓名' },
      email: { en: 'Email', cn: '邮箱' },
      message: { en: 'Message', cn: '留言' },
      status: { en: 'Status', cn: '状态' },
      createdAt: { en: 'Created At', cn: '创建时间' },
    },
    buttons: {
      // reserved for future dynamic fields if needed (e.g., adding multiple related artists)
    },
  };

/* =============================================================================
  Enquire Form Schema Definition (matches Prisma Enquire model)
============================================================================= */
const ENQUIRE_SCHEMA = [
  {
    key: 'contact',
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'email', type: 'text', required: true },
    ],
  },
  {
    key: 'message',
    fields: [
      { name: 'message', type: 'multiline', rows: 5 },
    ],
  },
  {
    key: 'system',
    fields: [
      { name: 'status', type: 'select', options: ['Pending', 'Responded', 'Closed'] },
      // createdAt is typically handled by the DB/server, but if you need to display it:
      // { name: 'createdAt', type: 'text', disabled: true },
    ],
  }
];

/* =============================================================================
  Enquire Form Section Component
============================================================================= */
const EnquireFormSection = ({
  form,
  disabled = false,
  onFieldChange,
  colors = {},
  relatedMediaSelectors,
  relatedContentSelectors,
}) => {
  const { isCn } = useContext(LanguageContext);

  /* ---------- 将集中标签注入到 schema ---------- */
  const enhancedSchema = ENQUIRE_SCHEMA.map((section) => {
    const enhancedSection = { ...section };

    if (ENQUIRE_FORM_LABELS?.tabs?.[section.key]) {
      enhancedSection.label = ENQUIRE_FORM_LABELS.tabs[section.key];
    }

    if (section.fields) {
      enhancedSection.fields = section.fields.map((field) => ({
        ...field,
        label:
          ENQUIRE_FORM_LABELS?.fields?.[field.name] || {
            en: field.name,
            cn: field.name,
          },
      }));
    }

    return enhancedSection;
  });

  const normalizeKey = (key) => key?.toLowerCase();

  const getLabelFunc = (key) => {
    const lang = isCn ? 'cn' : 'en';
    const normKey = normalizeKey(key);

    if (ENQUIRE_FORM_LABELS?.fields?.[normKey]?.[lang]) {
      return ENQUIRE_FORM_LABELS.fields[normKey][lang];
    }
    if (ENQUIRE_FORM_LABELS?.tabs?.[normKey]?.[lang]) {
      return ENQUIRE_FORM_LABELS.tabs[normKey][lang];
    }
    if (ENQUIRE_FORM_LABELS?.buttons?.[normKey]?.[lang]) {
      return ENQUIRE_FORM_LABELS.buttons[normKey][lang];
    }

    return key.replace(/[_-]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getTabLabel = (tabKey, fallbackLabel) => {
    const lang = isCn ? 'cn' : 'en';
    return (
      ENQUIRE_FORM_LABELS?.tabs?.[tabKey]?.[lang] ||
      (fallbackLabel && fallbackLabel[lang]) ||
      tabKey.replace(/[_-]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    );
  };

  const customRenderers = {
    relatedMediaSelectors,
    relatedContentSelectors,
  };

  return (
    <TabbedFormManager
      form={form}
      schema={enhancedSchema}
      getLabelFunc={getLabelFunc}
      getTabLabel={getTabLabel}
      onFieldChange={onFieldChange}
      colors={colors}
      disabled={disabled}
      customRenderers={customRenderers}
      isCn={isCn}
      getLabel={getLabelFunc}
      labelFunc={getLabelFunc}
      getFieldLabel={getLabelFunc}
    />
  );
};

export default EnquireFormSection;