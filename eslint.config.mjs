import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * ESLint flat config — Next 16 ships its rules as flat configs, so these are
 * spread directly. (Wrapping them in @eslint/eslintrc's FlatCompat throws
 * "Converting circular structure to JSON" with eslint-config-next v16.)
 *
 * Generated/vendored output is ignored; everything under src is linted.
 */
export default [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "dist/**",
      "build/**",
      "src/generated/**",
      "docs/**",
      "*.config.js",
      "*.config.mjs",
      "scripts/**",
      "tests/**",
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // The label dictionaries intentionally contain many near-duplicate keys
      // and long Chinese strings; these two rules add noise without value here.
      "react/no-unescaped-entities": "off",
      // Images are self-hosted on R2 and rendered through OptimizedImage, which
      // owns loading / fallback / blur / GIF-restart itself; next/image's
      // optimizer is not wired up, so this rule does not apply here.
      "@next/next/no-img-element": "off",
      // React 19's compiler-oriented rule flags every effect that stores the
      // result of a fetch, a hydration flag or a route-change reset. That is
      // the established pattern in this codebase (~50 sites), and rewriting
      // them to useSyncExternalStore / react-query is a separate migration.
      // Kept as a warning so the count stays visible and ratcheted.
      "react-hooks/set-state-in-effect": "warn",
      // No TypeScript here, so these two replace the checks TS would give for
      // free: a missing import or a wrong-scope variable (the "SITE is not
      // defined" / "isConstructionLanding is not defined" class of bug) must
      // fail lint, not only at runtime.
      "no-undef": "error",
      // no-undef does not see JSX tag names, which is how both missing imports
      // slipped through: <ManagerTopBar /> and useManagerSave() render fine in
      // a dev build and throw only in the browser.
      "react/jsx-no-undef": "error",
      "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_", "varsIgnorePattern": "^_", "caughtErrors": "none", "ignoreRestSiblings": true }],
      "@typescript-eslint/no-unused-expressions": ["warn", { "allowShortCircuit": true }],
    },
  },
];
