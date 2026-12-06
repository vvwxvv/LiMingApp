/**
 * ----------------------------------------------------------------------------
 * Resume Export Utilities – Fully compatible with Prisma Resume model
 * ----------------------------------------------------------------------------
 * Model fields (Prisma):
 *   id, artist, year, start_date, end_date, type, description,
 *   introduction, mark, language, updatedAt
 * ----------------------------------------------------------------------------
 */

// ============ 统一标签配置 ============
const FIELD_LABELS = {
    en: {
      id: "ID",
      artist: "Artist",
      year: "Year",
      start_date: "Start Date",
      end_date: "End Date",
      type: "Type",
      description: "Description",
      introduction: "Introduction",
      language: "Language",
      updatedAt: "Updated At",
    },
    zh: {
      id: "ID",
      artist: "艺术家",
      year: "年份",
      start_date: "开始日期",
      end_date: "结束日期",
      type: "类型",
      description: "描述",
      introduction: "引言",
      language: "语言",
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
  export function createComprehensiveResumeExport(resumeData, isCn = false) {
    if (!Array.isArray(resumeData)) return [];
    const labels = getLabels(isCn);

    return resumeData.map((item) => ({
      [labels.id]: item.id || "",
      [labels.artist]: item.artist || "",
      [labels.year]: item.year || "",
      [labels.start_date]: item.start_date || "",
      [labels.end_date]: item.end_date || "",
      [labels.type]: item.type || "",
      [labels.description]: item.description || "",
      [labels.introduction]: formatArrayField(item.introduction),
      [labels.language]: item.language || "",
      [labels.updatedAt]: formatDateTime(item.updatedAt),
    }));
  }

  // ============ 2. CSV 格式化（使用统一标签） ============
    // ============ 3. 简化导出（仅核心字段） ============
    // ============ 4. 语言专用导出（不适用，但保留占位，实际返回综合导出） ============
    // ============ 5. 双语合并（与综合导出相同） ============
    // ============ 6. 详细导出 ============
    // ============ 7. 统计数据 ============
    // ============ 8. 统计导出为行数组 ============
    // ============ 9. 文件名生成 ============
    // ============ 10. 格式化辅助（保留原有接口风格） ============
      // ============ 11. 数据规范化 ============
  export const normalizeResumeRow = (row) => {
    let mongoId = row._id?.$oid || row._id || row.id;
    if (mongoId && typeof mongoId === "object") {
      mongoId = mongoId.$oid || JSON.stringify(mongoId);
    }

    return {
      id: mongoId ? String(mongoId) : `temp_${Date.now()}_${Math.random()}`,
      _id: mongoId,
      artist: row.artist || "",
      year: row.year || "",
      start_date: row.start_date || "",
      end_date: row.end_date || "",
      type: row.type || "",
      description: row.description || "",
      introduction: Array.isArray(row.introduction) ? row.introduction : [],
      language: row.language || "",
      updatedAt: row.updatedAt || "",
      isNew: row.isNew || false,
    };
  };
