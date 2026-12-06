import React, { useContext } from 'react';

/* ---------- internal imports ---------- */
import { LanguageContext } from '@/components/contexts/LanguageContext';

/* ---------- reusable components ---------- */
import TabbedFormManager from '@/modules/manager/components/forms/managers/TabbedFormManager';

/* ---------- labels (kept with the section: one consumer) ---------- */
const WRITING_FORM_LABELS = {
  fields: {
    // Basic fields
    cover_image_url: { en: "Cover Image", cn: "封面图片" },
    title: { en: "Title", cn: "标题" },
    subtitle: { en: "Subtitle", cn: "副标题" },
    author: { en: "Author", cn: "作者" },
    
    // Content fields
    summary: { en: "Summary", cn: "摘要" },
    content: { en: "Content", cn: "正文" },
    paragraphs: { en: "Paragraphs", cn: "段落" },
    caption: { en: "Caption", cn: "说明" },
    
    // Metadata fields
    keywords: { en: "Keywords", cn: "关键词" },
    tags: { en: "Tags", cn: "标签" },
    category: { en: "Category", cn: "分类" },
    type: { en: "Type", cn: "类型" },
    year: { en: "Year", cn: "年份" },
    
    // Publishing fields
    status: { en: "Status", cn: "状态" },
    is_published: { en: "Published", cn: "已发布" },
    read_time: { en: "Read Time (min)", cn: "阅读时长（分钟）" },
    view_count: { en: "View Count", cn: "浏览量" },
    order: { en: "Order", cn: "排序" },
    language: { en: "Language", cn: "语言" },
  },
  
  // Tab labels - these MUST match the schema keys exactly
  tabs: {
    basic: { en: "Basic Information", cn: "基本信息" },
    content: { en: "Content", cn: "内容" },
    metadata: { en: "Metadata", cn: "元数据" },
    tags: { en: "Tags", cn: "标签" },
    paragraphs: { en: "Paragraphs", cn: "段落" },
  },
  
  // Button labels
  buttons: {
    addParagraph: { en: "Add Paragraph", cn: "添加段落" },
    addKeyword: { en: "Add Keyword", cn: "添加关键词" },
    addTag: { en: "Add Tag", cn: "添加标签" },
    updateWriting: { en: "Update Writing", cn: "更新文章" },
    publish: { en: "Publish", cn: "发布" },
    unpublish: { en: "Unpublish", cn: "取消发布" },
  },
  
  // UI Text
  UI_TEXT: {
    uploadError: { en: "Upload failed", cn: "上传失败" },
    uploadSuccess: { en: "Upload successful", cn: "上传成功" },
    updateSuccess: { en: "Updated successfully", cn: "更新成功" },
    updateError: { en: "Update failed", cn: "更新失败" },
    publishSuccess: { en: "Published successfully", cn: "发布成功" },
    unpublishSuccess: { en: "Unpublished successfully", cn: "取消发布成功" },
    moreInfoSummary: { en: "More Information", cn: "更多信息" },
  },
  
  // Selector labels - add these for consistency
  selectors: {
    category: { en: "Category", cn: "分类" },
    type: { en: "Type", cn: "类型" },
    status: { en: "Status", cn: "状态" },
    language: { en: "Language", cn: "语言" },
    order: { en: "Order", cn: "排序" },
    selectCategory: { en: "Select category", cn: "选择分类" },
    selectType: { en: "Select type", cn: "选择类型" },
    selectStatus: { en: "Select status", cn: "选择状态" },
    selectLanguage: { en: "Select language", cn: "选择语言" },
  },
};

/* =============================================================================
Writing Form Schema Definition
============================================================================= */
const WRITING_SCHEMA = [
  {
    key: 'basic',
    fields: [
      { name: 'title', type: 'text' },
      { name: 'subtitle', type: 'text' },
      { name: 'author', type: 'text' },
      // Year dropdown (1980 → current year) — shared YearSelector.
      { name: 'year', type: 'year' },
    ],
  },
  {
    key: 'content',
    fields: [
      { name: 'summary', type: 'multiline', rows: 3 },
      { name: 'caption',  type: 'multiline', rows: 3  },
    ],
  },
  {
    key: 'paragraphs',
    type: 'array',
    fieldName: 'paragraphs',
    multiline: true,
    rows: 5,
  },
  {
    key: 'metadata',
    fields: [
      { name: 'keywords', type: 'text' },
      { name: 'category', type: 'text' },
      { name: 'type', type: 'text' },
      { name: 'status', type: 'text' },
      { name: 'tag', type: 'text' },
      // Language dropdown — shared LanguageSelector (EN / CN).
      { name: 'language', type: 'language' },
    ],
  },
];

/* =============================================================================
Writing Form Section Component
============================================================================= */
const WritingFormSection = ({
  form,
  disabled = false,
  onFieldChange,
  colors = {},
}) => {
  const { isCn } = useContext(LanguageContext);

  /* ---------- FORCE our labels into the schema itself ---------- */
  const enhancedSchema = WRITING_SCHEMA.map(section => {
    const enhancedSection = { ...section };

    // Add label to section
    if (WRITING_FORM_LABELS?.tabs?.[section.key]) {
      enhancedSection.label = WRITING_FORM_LABELS.tabs[section.key];
    }

    // Add labels to each field
    if (section.fields) {
      enhancedSection.fields = section.fields.map(field => ({
        ...field,
        label: WRITING_FORM_LABELS?.fields?.[field.name] || { en: field.name, cn: field.name },
      }));
    }

    // Add label for array type sections
    if (section.type === 'array' && section.fieldName) {
      enhancedSection.label = WRITING_FORM_LABELS?.fields?.[section.fieldName] || { 
        en: section.fieldName, 
        cn: section.fieldName 
      };
      enhancedSection.addLabel = WRITING_FORM_LABELS?.fields?.[`add${section.fieldName}`] || {
        en: `Add ${section.fieldName}`,
        cn: `添加${section.fieldName}`
      };
    }

    return enhancedSection;
  });

  // Normalize keys for label lookup
  const normalizeKey = (key) => key?.toLowerCase();

  /* ---------- Simple label function that ALWAYS uses our centralized labels ---------- */
  const getLabelFunc = (key) => {
    const lang = isCn ? 'cn' : 'en';
    const normKey = normalizeKey(key);

    // Check all possible locations for this label
    if (WRITING_FORM_LABELS?.fields?.[normKey]?.[lang]) {
      return WRITING_FORM_LABELS.fields[normKey][lang];
    }

    if (WRITING_FORM_LABELS?.tabs?.[normKey]?.[lang]) {
      return WRITING_FORM_LABELS.tabs[normKey][lang];
    }

    return key.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  /* ---------- Tab label function ---------- */
  const getTabLabel = (tabKey, fallbackLabel) => {
    const lang = isCn ? 'cn' : 'en';
    return (
      WRITING_FORM_LABELS?.tabs?.[tabKey]?.[lang] ||
      (fallbackLabel && fallbackLabel[lang]) ||
      tabKey.replace(/[_-]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    );
  };

  /* ---------- render ---------- */
  return (
    <TabbedFormManager
      form={form}
      schema={enhancedSchema}
      getLabelFunc={getLabelFunc}
      getTabLabel={getTabLabel}
      onFieldChange={onFieldChange}
      colors={colors}
      disabled={disabled}
      isCn={isCn}
    />
  );
};

export default WritingFormSection;