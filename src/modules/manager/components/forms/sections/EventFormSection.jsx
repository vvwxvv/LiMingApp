// EventFormSection.jsx — matches updated Prisma Event model
import React, { useContext } from 'react';

/* ---------- internal imports ---------- */
import { LanguageContext } from '@/components/contexts/LanguageContext';

/* ---------- reusable component ---------- */
import TabbedFormManager from '@/modules/manager/components/forms/managers/TabbedFormManager';

/* ---------- labels (kept with the section: one consumer) ---------- */
const EVENT_FORM_LABELS = {
  tabs: {
    basic: { en: "Basic Info", cn: "基本信息" },
    datetime: { en: "Date & Time", cn: "日期与时间" },
    location: { en: "Location", cn: "地点" },
    credits: { en: "Credits", cn: "鸣谢" },
    content: { en: "Content", cn: "内容" },
    relations: { en: "Related Artworks", cn: "关联作品" },
    metadata: { en: "Metadata", cn: "元数据" },
    introduction: { en: "Introduction", cn: "引言" },
    links: { en: "Links", cn: "链接" },
    ordering: { en: "Ordering", cn: "排序" }
  },
  fields: {
    title: { en: "Title", cn: "标题" },
    type: { en: "Type", cn: "类型" },
    mark: { en: "Mark", cn: "标记" },
    year: { en: "Year", cn: "年份" },
    start_date: { en: "Start Date", cn: "开始日期" },
    end_date: { en: "End Date", cn: "结束日期" },
    open_time: { en: "Opening Hours", cn: "开放时间" },
    venue: { en: "Venue", cn: "场馆" },
    address: { en: "Address", cn: "地址" },
    host: { en: "Host", cn: "主办方" },
    support: { en: "Support", cn: "支持单位" },
    special_thanks: { en: "Special Thanks", cn: "特别鸣谢" },
    caption: { en: "Caption", cn: "说明文字" },
    cover_img_url: { en: "Cover Image URL", cn: "封面图链接" },
    related_artwork_title: { en: "Related Artwork Title", cn: "关联作品标题" },
    related_artist: { en: "Related Artist", cn: "相关艺术家" },
    order: { en: "Order", cn: "排序" },
    language: { en: "Language", cn: "语言" },
    introduction: { en: "Introduction Paragraph", cn: "引言段落" }
  },
  buttons: {
    addIntroduction: { en: "Add Paragraph", cn: "添加段落" },
    addRelatedArtwork: { en: "Add Related Artwork", cn: "添加关联作品" }
  }
};

/* =============================================================================
  Event Form Schema Definition (matches updated Prisma Event model)
============================================================================= */
const EVENT_SCHEMA = [
  {
    key: 'basic',
    fields: [
      { name: 'title', type: 'text' },
      { name: 'subtitle', type: 'text' },
      { name: 'type', type: 'text' },
    ],
  },
  {
    key: 'datetime',
    fields: [
      // Year dropdown (1980 → current year) — shared YearSelector.
      { name: 'year', type: 'year' },
      { name: 'date_time', type: 'text' },
    ],
  },
  {
    key: 'location',
    fields: [
      { name: 'venue', type: 'text' },
      { name: 'address', type: 'text' },
    ],
  },
  {
    key: 'credits',
    fields: [
      { name: 'host', type: 'text' },
      { name: 'support', type: 'text' },
      { name: 'special_thanks', type: 'text' },
    ],
  },
  {
    key: 'content',
    fields: [
      { name: 'caption', type: 'multiline', rows: 3 },
    ],
  },
  {
    key: 'introduction',
    type: 'array',
    fieldName: 'introduction',
    rows: 3,
    multiline: true,
  },
  {
    key: 'relations',   // 保留原 key 以兼容标签，但字段改为 related_artist
    type: 'relation',
    fieldName: 'related_artist',
    relation: {
      endpoint: 'about',
      labelKey: 'artist',
      languageField: 'language',
      matchLanguage: true,
      unique: true,
    },
    matchField: 'language',
    placeholder: { en: 'Select or type related artists', cn: '选择或输入相关艺术家' },
  },
  {
    key: 'links',
    fields: [
      { name: 'web_url', type: 'text' },
      { name: 'video_url', type: 'text' },
    ],
  },
  {
    // 排序：只显示编号 + 跳转排序页
    key: 'ordering',
    type: 'order',
    fieldName: 'order',
    label: { en: 'Order', cn: '排序' },
    orderPagePath: '/manager/event/reorder',
  },

];

/* =============================================================================
  Event Form Section Component
============================================================================= */
const EventFormSection = ({
  form,
  disabled = false,
  onFieldChange,
  colors = {},
  relatedMediaSelectors,
  relatedContentSelectors,
}) => {
  const { isCn } = useContext(LanguageContext);

  /* ---------- FORCE our labels into the schema itself ---------- */
  const enhancedSchema = EVENT_SCHEMA.map(section => {
    const enhancedSection = { ...section };
    
    if (EVENT_FORM_LABELS?.tabs?.[section.key]) {
      enhancedSection.label = EVENT_FORM_LABELS.tabs[section.key];
    }
    
    if (section.fields) {
      enhancedSection.fields = section.fields.map(field => ({
        ...field,
        label: EVENT_FORM_LABELS?.fields?.[field.name] || { en: field.name, cn: field.name }
      }));
    }
    
    if (section.key === 'introduction') {
      enhancedSection.addLabel = EVENT_FORM_LABELS?.buttons?.addIntroduction;
    }
    if (section.key === 'relations') {
      enhancedSection.addLabel = EVENT_FORM_LABELS?.buttons?.addRelatedArtist; // 更新按钮标签键
    }
    
    return enhancedSection;
  });

  const normalizeKey = (key) => key?.toLowerCase();

  const getLabelFunc = (key) => {
    const lang = isCn ? 'cn' : 'en';
    const normKey = normalizeKey(key);

    if (EVENT_FORM_LABELS?.fields?.[normKey]?.[lang]) {
      return EVENT_FORM_LABELS.fields[normKey][lang];
    }
    if (EVENT_FORM_LABELS?.tabs?.[normKey]?.[lang]) {
      return EVENT_FORM_LABELS.tabs[normKey][lang];
    }
    if (EVENT_FORM_LABELS?.buttons?.[normKey]?.[lang]) {
      return EVENT_FORM_LABELS.buttons[normKey][lang];
    }

    return key.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getTabLabel = (tabKey, fallbackLabel) => {
    const lang = isCn ? 'cn' : 'en';
    return (
      EVENT_FORM_LABELS?.tabs?.[tabKey]?.[lang] ||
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

export default EventFormSection;