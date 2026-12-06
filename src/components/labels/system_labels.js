/**
 * Copy for the system pages (error / not found / fatal). Kept in the same
 * en+cn shape as every other label pack so the parity gate covers it and a
 * language pack can be swapped without touching the components.
 *
 * The *Light / *Dark wording difference is intentional: the error page keeps
 * a short line because the reader cannot act on a stack trace.
 */

export const SYSTEM_MESSAGE = {
  errorEyebrow: { en: "Something went wrong", cn: "出错了" },
  errorTitle: { en: "This page could not be loaded", cn: "这一页没能加载出来" },
  errorBody: {
    en: "Try again once. If it keeps failing, go back to the start and reopen the page.",
    cn: "可以重试一次；如果还不行，回到首页再进来。",
  },
  errorRetry: { en: "Try again", cn: "重试" },

  notFoundEyebrow: { en: "404", cn: "404" },
  notFoundTitle: { en: "This page does not exist", cn: "这一页不存在" },
  notFoundBody: {
    en: "The link may have moved, or the address has a typo.",
    cn: "链接可能已经失效，或者地址打错了。",
  },
  notFoundHome: { en: "Home", cn: "回首页" },
  notFoundArtworks: { en: "Artworks", cn: "看作品" },

  fatalTitle: { en: "The site failed to start", cn: "站点启动失败" },
  fatalBody: { en: "Reload the page.", cn: "请刷新页面。" },
  fatalReload: { en: "Reload", cn: "刷新" },

  home: { en: "Home", cn: "回首页" },
};

