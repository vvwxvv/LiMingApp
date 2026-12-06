"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { writingManagerConfig } from "@/config/writingConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...writingManagerConfig,
      filterFields: ["type","year"],
      defaultSortOption: "year",
      sortOptions: [
        { value: "year", field: "year", direction: "desc", label: { en: "Year", cn: "年份" } },
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...writingManagerConfig.groupBy,
        default: "year",
        options: [
          { value: "year", field: "year", label: { en: "Year", cn: "年份" } },
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
          { value: "category", field: "category", label: { en: "Category", cn: "分类" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
