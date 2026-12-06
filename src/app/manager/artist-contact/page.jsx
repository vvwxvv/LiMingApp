"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { artistContactManagerConfig } from "@/config/artistContactConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...artistContactManagerConfig,
      filterFields: [],
      defaultSortOption: "name",
      sortOptions: [
        { value: "name", field: "artist_name", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...artistContactManagerConfig.groupBy,
        default: "none",
        options: [

        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
