// Look up a localized hover-tooltip hint for a manager control.
import TIPS from "@/data/manager_guide_tooltips.json";

export const tip = (key, isCn) => {
  const t = TIPS.tooltips && TIPS.tooltips[key];
  if (!t) return undefined;
  return isCn ? t.cn || t.en : t.en || t.cn;
};
