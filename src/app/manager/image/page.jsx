"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { imageManagerConfig } from "@/config/imageConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...imageManagerConfig,
      filterFields: ["type","tag_source"],
      defaultSortOption: "title",
      sortOptions: [
        { value: "title", field: "title", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...imageManagerConfig.groupBy,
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
