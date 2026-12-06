// Shared batch-save routine for the batch-edit layouts.
// There is no bulk endpoint: rows are written one by one to POST /api/<x>
// and PUT /api/<x>/<id>. Failures come back as data so the caller can tell
// the user exactly what did not save instead of showing a success toast.

async function readError(response) {
  try {
    const body = await response.json();
    return body.message || body.error || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

/**
 * PUT one row. Most collections expose /api/<x>/<id>, but a few (enquire,
 * form-settings) only ship the collection route, which takes ?id=. Try the
 * path form first and fall back to the query form on 404/405.
 */
async function putRow(apiEndpoint, id, body) {
  const init = { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const direct = await fetch(`${apiEndpoint}/${id}`, init);
  if (direct.status !== 404 && direct.status !== 405) return direct;
  const viaQuery = await fetch(`${apiEndpoint}?id=${encodeURIComponent(id)}`, init);
  return viaQuery.ok ? viaQuery : direct;
}

/**
 * @param {object}   options
 * @param {string}   options.apiEndpoint  e.g. "/api/artwork"
 * @param {Array}    options.created      rows that do not exist on the server yet
 * @param {Array}    options.updated      existing rows whose values changed
 * @param {Function} [options.labelOf]    row → human label used in the error toast
 * @returns {Promise<{failures: Array<{label: string, error: string}>, created: number, updated: number}>}
 */
export async function saveBatchChanges({ apiEndpoint, created = [], updated = [], labelOf = () => "" }) {
  const failures = [];
  let createdCount = 0;
  let updatedCount = 0;

  for (const item of created) {
    const { id, isNew, _id, ...itemData } = item;
    const response = await fetch(apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(itemData),
    });
    if (response.ok) createdCount++;
    else failures.push({ label: labelOf(item) || "new row", error: await readError(response) });
  }

  for (const item of updated) {
    const { id, isNew, _id, ...itemData } = item;
    const response = await putRow(apiEndpoint, _id, itemData);
    if (response.ok) updatedCount++;
    else failures.push({ label: labelOf(item) || _id, error: await readError(response) });
  }

  return { failures, created: createdCount, updated: updatedCount };
}
