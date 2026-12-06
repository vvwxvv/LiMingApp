// bibliographyBatchEditUtils.js
// Utilities for Bibliography model (Prisma)
// Fields:
//   id, related_exhibition, title, subtitle, cover_img_url, author,
//   type, year, date, published_at, pdf_url, web_url, video_url, order, updatedAt



// ── getBibliographyFieldGroups ──────────────────────────────────────────
export const getBibliographyFieldGroups = (isCn) => {
  const groupKeyLabels = {
    basic:  isCn ? "基本信息" : "Basic Info",
    media:  isCn ? "媒体链接" : "Media Links",
    relations: isCn ? "关联"   : "Relations",
    meta:   isCn ? "元数据"   : "Metadata",
  };

  return {
    basic:    ["title", "subtitle", "cover_img_url", "author", "type", "year", "date", "published_at"],
    media:    ["pdf_url", "web_url", "video_url"],
    relations: ["related_exhibition"],
    meta:     ["order"],
    groupKeyLabels,
  };
};

// ── getBibliographySchemaFields ─────────────────────────────────────────
export const getBibliographySchemaFields = () => [
  { name: "title",    labelKey: "title",    label: "Title"           },
  { name: "subtitle", labelKey: "subtitle", label: "Subtitle"        },
  { name: "cover_img_url", labelKey: "coverImgUrl", label: "Cover Image URL" },
  { name: "author",   labelKey: "author",   label: "Author"          },
  { name: "type",     labelKey: "type",     label: "Type"            },
  { name: "year",     labelKey: "year",     label: "Year"            },
  { name: "date",     labelKey: "date",     label: "Date"            },
  { name: "published_at", labelKey: "publishedAt", label: "Published At" },
  { name: "pdf_url",  labelKey: "pdfUrl",   label: "PDF URL"         },
  { name: "web_url",  labelKey: "webUrl",   label: "Website URL"     },
  { name: "video_url", labelKey: "videoUrl", label: "Video URL"      },
  { name: "related_exhibition", labelKey: "relatedGallery", label: "Related Gallery/Exhibition" },
  { name: "order",    labelKey: "order",    label: "Order"           },
];

// ── getBibliographyFieldTypes ───────────────────────────────────────────
export const getBibliographyFieldTypes = () => ({
  arrayFields:     ["related_exhibition"],
  multilineFields: ["subtitle", "date", "published_at"], // optional; can adjust
});