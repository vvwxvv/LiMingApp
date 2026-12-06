# Config — two homes, one rule

| Folder | Holds |
| --- | --- |
| `src/config/` | **Schema configs** (`<name>Config`) — canonical definition of each collection: labels, `api.endpoints`, `fields`, `components`, `settings`, `typeOptions`. Used by the manager edit forms and the site pages. |
| `src/modules/manager/config/` | **Manager list configs** (`<name>ManagerConfig`) — list/grid view configs for `ManagerCollectionLayout`, plus `reorderConfigs.jsx` and `schemaBatchGroupConfig.js`. |

## Schema configs (`src/config`)

Every collection with a form has exactly one file here, sharing the same shape (`itemUrl`, `schemaName`, `api`, `page`, `fields`, `components`, `settings`, `labels`, `typeOptions`):

`aboutConfig.js` · `artworkConfig.js` · `imageConfig.js` · `eventConfig.js` · `exhibitionConfig.js` · `videoConfig.js` · `webConfig.js` · `writingConfig.js` · `enquireConfig.js` · `bibliographyConfig.js` · `resumeConfig.js` · `seriesConfig.js` · `artistContactConfig.js`

`subscribe` is list-only (no form), so it has only `subscribeManagerConfig.js`.

Each create/edit page renders the form through the config:
```jsx
import { bibliographyConfig } from "@/config/bibliographyConfig";
<bibliographyConfig.components.createFormComponent />
```

## Rules

- Schema config → `src/config`. Manager list config → `src/modules/manager/config`. Site-only → `src/modules/site/config`.
- Both manager pages and site pages import schema configs from `@/config/<name>`.
- One field list / one label per concept — never duplicate across the two configs.