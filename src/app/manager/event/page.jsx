"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { eventManagerConfig } from "@/config/eventConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...eventManagerConfig,
      filterFields: ["type","year"],
      defaultSortOption: "year",
      sortOptions: [
        { value: "year", field: "year", direction: "desc", label: { en: "Year", cn: "年份" } },
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...eventManagerConfig.groupBy,
        default: "year",
        options: [
          { value: "year", field: "year", label: { en: "Year", cn: "年份" } },
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
