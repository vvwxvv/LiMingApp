"use client";

import { useMemo } from "react";
import ManagerCollectionPage from "@/modules/manager/components/layouts/ManagerCollectionPage";
import { aboutManagerConfig } from "@/config/aboutConfig";

export default function AboutManagerPage() {
  const config = useMemo(() => aboutManagerConfig, []);
  return <ManagerCollectionPage config={config} />;
}
