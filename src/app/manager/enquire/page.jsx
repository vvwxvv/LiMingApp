"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { enquireManagerConfig } from "@/config/enquireConfig";

export default function Page() {
  const config = useMemo(
    () => ({
      ...enquireManagerConfig,
      filterFields: ["status"],
      defaultSortOption: "name",
      sortOptions: [
        { value: "name", field: "name", direction: "asc", label: { en: "A–Z", cn: "字母 A–Z" } },
      ],
      groupBy: {
        ...enquireManagerConfig.groupBy,
        default: "status",
        options: [
          { value: "status", field: "status", label: { en: "Status", cn: "状态" } },
        ],
      },
    }),
    []
  );
  return <ManagerCollectionPage config={config} />;
}
