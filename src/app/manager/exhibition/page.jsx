"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { exhibitionManagerConfig } from "@/config/exhibitionConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...exhibitionManagerConfig,
      filterFields: ["type","year"],
      defaultSortOption: "year",
      sortOptions: [
        { value: "year", field: "year", direction: "desc", label: { en: "Year", cn: "年份" } },
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...exhibitionManagerConfig.groupBy,
        default: "year",
        options: [
          { value: "year", field: "year", label: { en: "Year", cn: "年份" } },
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
          { value: "venue", field: "venue", label: { en: "Venue", cn: "场地" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
