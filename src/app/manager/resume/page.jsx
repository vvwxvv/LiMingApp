"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { resumeManagerConfig } from "@/config/resumeConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...resumeManagerConfig,
      filterFields: ["type", "year"],
      defaultSortOption: "year",
      sortOptions: [
        { value: "year", field: "year", direction: "desc", label: { en: "Year", cn: "年份" } },
        { value: "title", field: "description", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...resumeManagerConfig.groupBy,
        default: "type",
        options: [
          { value: "year", field: "year", label: { en: "Year", cn: "年份" } },
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
        ],
      },
    }),
    []
  );

  return <ManagerCollectionPage config={config} modes={["list"]} />;
}
