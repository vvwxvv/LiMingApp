/**
 * ----------------------------------------------------------------------------
 * Bibliography Export Utilities – Fully compatible with Prisma Bibliography model
 * ----------------------------------------------------------------------------
 * Model fields (Prisma):
 *   id, related_exhibition, title, subtitle, cover_img_url, author,
 *   type, year, date, published_at, pdf_url, web_url, video_url, order, updatedAt
 * ----------------------------------------------------------------------------
 */

// ============ 统一标签配置 ============
const FIELD_LABELS = {
    en: {
      id: "ID",
      title: "Title",
      subtitle: "Subtitle",
      cover_img_url: "Cover Image URL",
      author: "Author",
      type: "Type",
      year: "Year",
      date: "Date",
      published_at: "Published At",
      pdf_url: "PDF URL",
      web_url: "Website URL",
      video_url: "Video URL",
      related_exhibition: "Related Gallery/Exhibition",
      order: "Order",
      updatedAt: "Updated At",
    },
    zh: {
      id: "ID",
      title: "标题",
      subtitle: "副标题",
      cover_img_url: "封面图片",
      author: "作者",
      type: "类型",
      year: "年份",
      date: "日期",
      published_at: "出版时间",
      pdf_url: "PDF链接",
      web_url: "网页链接",
      video_url: "视频链接",
      related_exhibition: "关联画廊/展览",
      order: "排序",
      updatedAt: "更新时间",
    },
  };
  
  // ============ 工具函数 ============
  function getLabels(isCn) {
    return isCn ? FIELD_LABELS.zh : FIELD_LABELS.en;
  }
  
  function formatArrayField(value) {
    return Array.isArray(value) ? value.join("; ") : "";
  }
  
  function formatDateTime(value) {
    if (!value) return "";
    try {
      const date = new Date(value);
      return date.toISOString().split("T")[0] + " " + date.toTimeString().split(" ")[0];
    } catch {
      return "";
    }
  }
  
  // ============ 1. 综合导出（所有字段） ============
  export function createComprehensiveBibliographyExport(bibliographyData, isCn = false) {
    if (!Array.isArray(bibliographyData)) return [];
    const labels = getLabels(isCn);
  
    return bibliographyData.map((item) => ({
      [labels.id]: item.id || "",
      [labels.title]: item.title || "",
      [labels.subtitle]: item.subtitle || "",
      [labels.cover_img_url]: item.cover_img_url || "",
      [labels.author]: item.author || "",
      [labels.type]: item.type || "",
      [labels.year]: item.year || "",
      [labels.date]: item.date || "",
      [labels.published_at]: item.published_at || "",
      [labels.pdf_url]: item.pdf_url || "",
      [labels.web_url]: item.web_url || "",
      [labels.video_url]: item.video_url || "",
      [labels.related_exhibition]: formatArrayField(item.related_exhibition),
      [labels.order]: item.order || "",
      [labels.updatedAt]: formatDateTime(item.updatedAt),
    }));
  }
  
  // ============ 2. CSV 格式化（使用统一标签） ============
    
  // ============ 3. 简化导出（仅核心字段） ============
    
  // ============ 4. 语言专用导出（不适用，但保留占位，实际返回综合导出） ============
    
  // ============ 5. 双语合并（与综合导出相同） ============
    
  // ============ 6. 媒体 URL 验证 ============
    
  // ============ 7. 详细导出（含验证状态） ============
    
  // ============ 8. 统计数据 ============
    
  // ============ 9. 统计导出为行数组 ============
    
  // ============ 10. 文件名生成 ============
    
  // ============ 11. 格式化辅助（保留原有接口风格） ============
    
    
  // 无 introduction，提供空实现或返回 subtitle
    
    
  // ============ 12. 数据规范化（含新字段） ============
  export const normalizeBibliographyRow = (row) => {
    let mongoId = row._id?.$oid || row._id || row.id;
    if (mongoId && typeof mongoId === "object") {
      mongoId = mongoId.$oid || JSON.stringify(mongoId);
    }
  
    return {
      id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
      _id: mongoId,
      title: row.title || "",
      subtitle: row.subtitle || "",
      cover_img_url: row.cover_img_url || "",
      author: row.author || "",
      type: row.type || "",
      year: row.year || "",
      date: row.date || "",
      published_at: row.published_at || "",
      pdf_url: row.pdf_url || "",
      web_url: row.web_url || "",
      video_url: row.video_url || "",
      related_exhibition: Array.isArray(row.related_exhibition)
        ? row.related_exhibition
        : [],
      order: row.order || "",
      updatedAt: row.updatedAt || "",
      isNew: row.isNew || false,
    };
  };