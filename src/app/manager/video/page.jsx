"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { videoManagerConfig } from "@/config/videoConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...videoManagerConfig,
      filterFields: ["type","tag_source"],
      defaultSortOption: "title",
      sortOptions: [
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...videoManagerConfig.groupBy,
        default: "type",
        options: [
          { value: "type", field: "type", label: { en: "Type", cn: "类型" } },
          { value: "tag_source", field: "tag_source", label: { en: "Source", cn: "来源" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
