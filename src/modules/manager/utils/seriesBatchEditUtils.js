// seriesBatchEditUtils.js
// Utilities for Series model (Prisma)
// Fields:
//   id, cover_img_url, artist, title, type, medium, year, caption,
//   credits, special_thanks, introduction[], order, mark, tag[], language, updatedAt



// Small helper: coerce string / array → array


// ── getSeriesFieldGroups ──────────────────────────────────────────
export const getSeriesFieldGroups = (isCn) => {
  const groupKeyLabels = {
    basic:  isCn ? "基本信息" : "Basic Info",
    content: isCn ? "内容"   : "Content",
    credits: isCn ? "鸣谢"   : "Credits",
    introduction: isCn ? "引言" : "Introduction",
    meta:   isCn ? "元数据"   : "Metadata",
  };

  return {
    basic:    ["artist", "title", "type", "medium", "year"],
    content:  ["caption"],
    credits:  ["credits", "special_thanks"],
    introduction: ["introduction"],
    meta:     ["order", "mark", "tag", "language"],   //  tag (+ mark/language) added
    groupKeyLabels,
  };
};

// ── getSeriesSchemaFields ─────────────────────────────────────────
export const getSeriesSchemaFields = () => [
  { name: "cover_img_url", labelKey: "coverImgUrl", label: "Cover Image URL" },
  { name: "artist",   labelKey: "artist",   label: "Artist"          },
  { name: "title",    labelKey: "title",    label: "Title"           },
  { name: "type",     labelKey: "type",     label: "Type"            },
  { name: "medium",   labelKey: "medium",   label: "Medium"          },
  { name: "year",     labelKey: "year",     label: "Year"            },
  { name: "caption",  labelKey: "caption",  label: "Caption"         },
  { name: "credits",  labelKey: "credits",  label: "Credits"         },
  { name: "special_thanks", labelKey: "specialThanks", label: "Special Thanks" },
  { name: "introduction", labelKey: "introduction", label: "Introduction" },
  { name: "order",    labelKey: "order",    label: "Order"           },
  { name: "mark",     labelKey: "mark",     label: "Mark"            },   //  added
  { name: "tag",      labelKey: "tag",      label: "Tag"             },   //  added
  { name: "language", labelKey: "language", label: "Language"        },   //  added
];

// ── getSeriesFieldTypes ───────────────────────────────────────────
export const getSeriesFieldTypes = () => ({
  arrayFields:     ["introduction", "tag"],   //  tag added
  multilineFields: ["caption", "credits", "special_thanks"],
});