"use client";

import ManagerCollectionLayout from "./ManagerCollectionLayout";
import ManagerAboutLayout from "./ManagerAboutLayout";
import ManagerBibliographyLayout from "./ManagerBibliographyLayout";
import ManagerResumeLayout from "./ManagerResumeLayout";
import ManagerSubscribersLayout from "./ManagerSubscribersLayout";

/**
 * Layout registry — the ONE place a collection's UI shell is chosen.
 *
 * Each list config declares `ui.layout` (default "collection"). This component
 * maps that key to a layout. To switch a collection's skin, change the config
 * key (or add a mapping here) — no page code changes. This is the seam for a
 * one-click UI switch in the app factory: register a second skin under a new
 * key and point configs at it.
 */
const RENDER = {
  collection: (config) => <ManagerCollectionLayout config={config} />,
  about: () => <ManagerAboutLayout />,
  bibliography: () => <ManagerBibliographyLayout />,
  resume: () => <ManagerResumeLayout />,
  subscribers: () => <ManagerSubscribersLayout />,
};

export default function ManagerCollectionPage({ config }) {
  const key = config?.ui?.layout || "collection";
  const render = RENDER[key] || RENDER.collection;
  return render(config);
}
