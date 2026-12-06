"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { seriesManagerConfig } from "@/config/seriesConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...seriesManagerConfig,
      filterFields: ["type","medium","year"],
      defaultSortOption: "year",
      sortOptions: [
        { value: "year", field: "year", direction: "desc", label: { en: "Year", cn: "年份" } },
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...seriesManagerConfig.groupBy,
        default: "year",
        options: [
          { value: "year", field: "year", label: { en: "Year", cn: "年份" } },
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
          { value: "medium", field: "medium", label: { en: "Medium", cn: "媒介" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
