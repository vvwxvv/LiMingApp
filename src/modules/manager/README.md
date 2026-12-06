# src/modules/manager — structure

One principle: **one page type = one layout**; one card module; one hooks folder;
styles live in the component (no `styles/` subfolders); colours live in
`src/app/globals.css` (`:root` tokens).

## Layouts (`components/layouts/`)

- `ManagerCollectionLayout.jsx` — the generic collection list engine (search →
  filter → sort → group → cards/list → create/edit/batch/export/delete).
- Dedicated layouts: `ManagerAboutLayout`, `ManagerBibliographyLayout`,
  `ManagerResumeLayout`, `ManagerSubscribersLayout`, `ManagerFormSettingsLayout`,
  `GridViewLayout`, `ReorderLayout`.

## Components (`components/`)

- `cards/ManagerCard.jsx` — the one card module (full + compact view; header,
  formatting, edit/delete buttons all inlined).
- `editorial/EditorialList.jsx` — tokens + row body + accordion in one module.
- `batch_edit/{BatchEditCell,BatchEditHeader,BatchEditList}.jsx` — the consolidated
  batch-edit modules.
- `labels/` — manager labels + the shared registry (`managerLabels.js`).

## Config (`config/`)

- `src/config/<name>Config.js` — schema (form) configs (uniform shape).
- `src/modules/manager/config/<name>ManagerConfig.js` — list configs.
- `src/modules/manager/config/schemaBatchGroupConfig.js` — batch-edit columns.

## Rules

- Pages import a specific `Manager*Layout` directly (no barrel `index`).
- Do not create per-feature `hooks/` subfolders — use `manager/hooks/`.
- Labels come from the registry, never inline.
