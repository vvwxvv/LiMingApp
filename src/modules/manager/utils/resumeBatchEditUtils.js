// resumeBatchEditUtils.js
// Utilities for Resume model (Prisma)
// Fields:
//   id, artist, year, start_date, end_date, type, description,
//   introduction, mark, language, updatedAt



// ── getResumeFieldGroups ──────────────────────────────────────────
export const getResumeFieldGroups = (isCn) => {
  const groupKeyLabels = {
    basic:  isCn ? "基本信息" : "Basic Info",
    dates:  isCn ? "日期"     : "Dates",
    content: isCn ? "内容"   : "Content",
    introduction: isCn ? "引言" : "Introduction",
  };

  return {
    basic:    ["artist", "type", "year"],
    dates:    ["start_date", "end_date"],
    content:  ["description"],
    introduction: ["introduction"],
    groupKeyLabels,
  };
};

// ── getResumeSchemaFields ─────────────────────────────────────────
export const getResumeSchemaFields = () => [
  { name: "artist",     labelKey: "artist",     label: "Artist"      },
  { name: "year",       labelKey: "year",       label: "Year"        },
  { name: "start_date", labelKey: "startDate",  label: "Start Date"  },
  { name: "end_date",   labelKey: "endDate",    label: "End Date"    },
  { name: "type",       labelKey: "type",       label: "Type"        },
  { name: "description", labelKey: "description", label: "Description" },
  { name: "introduction", labelKey: "introduction", label: "Introduction" },
];

// ── getResumeFieldTypes ───────────────────────────────────────────
export const getResumeFieldTypes = () => ({
  arrayFields:     ["introduction"],
  multilineFields: ["description"], // optional; can adjust
});
