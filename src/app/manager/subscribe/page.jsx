"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { subscribeManagerConfig } from "@/config/subscribeConfig";

export default function SubscribeManagerPage() {
  const config = useMemo(() => ({ ...subscribeManagerConfig, filterFields: [] }), []);
  return <ManagerCollectionPage config={config} />;
}
