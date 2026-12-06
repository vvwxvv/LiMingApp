// Import label functions for each schema type.
// NOTE: the schema introspection below is a hardcoded table; a PrismaClient used
// to be instantiated here only to import the library, which dragged ~34KB of
// server-only code into the browser bundle. It was never read.
import { getUserLabel } from '@/modules/manager/components/labels/manager_user_labels';


/**
 * Get field label from labels based on schema type and language
 * @param {string} schemaType - The schema type (artwork, image, video, event, about, subscribe, users)
 * @param {string} fieldKey - The field key
 * @param {boolean} isCn - Whether to return Chinese label
 * @returns {string} The field label
 */
const getFieldLabel = (schemaType, fieldKey, isCn = false) => {
  const language = isCn ? 'CN':'EN';
  
  // Map schema types to their respective label functions
  const labelFunctions = {
    users: getUserLabel
  };
  
  const labelFunction = labelFunctions[schemaType];
  if (labelFunction) {
    return labelFunction(fieldKey, language) || fieldKey;
  }
  
  return fieldKey;
};

/**
 * Get field groups configuration using data from form_fields.json
 * @param {string} schemaType - The schema type
 * @param {object} fieldGroups - Field groups configuration
 * @param {boolean} isCn - Whether to return Chinese labels
 * @returns {object} Field groups with labels from JSON
 */
export const getFieldGroupsWithLabels = (schemaType, fieldGroups, isCn = false) => {
  const result = {};
  
  Object.keys(fieldGroups).forEach(groupKey => {
    const group = fieldGroups[groupKey];
    result[groupKey] = {
      title: group.title,
      fields: group.fields.map(field => ({
        ...field,
        label: getFieldLabel(schemaType, field.key, isCn)
      }))
    };
  });
  
  return result;
};

/**
 * Get all available schema names
 * @returns {string[]} Array of schema names
 */


/**
 * Get all field names for a specific schema
 * @param {string} schemaName - The schema name
 * @returns {string[]} Array of field names
 */


