// Utility functions for working with the entity "type" option lists
// (defaults live in @/utils/siteMetaDefaults; meta.formTypes mirrors the
// artwork / exhibition / fair lists for the manager).
// This file provides type-specific utilities and re-exports from formOptionsUtils

import { FORM_TYPE_OPTIONS as formTypesData } from '@/utils/siteMetaDefaults';
import {  languageOptions } from '@/modules/manager/utils/forms/formOptionsUtils';

// Export constants and functions



export const eventTypes = formTypesData.event || [];


// Re-export from formOptionsUtils
export { languageOptions };

