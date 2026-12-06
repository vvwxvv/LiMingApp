/**
 * Client-side CSV from already-loaded rows — no extra request, no server work.
 *
 * Two things matter for a sheet opened in Excel:
 *  - a UTF-8 BOM, otherwise Chinese text arrives as mojibake;
 *  - a leading apostrophe on cells that start with = + - @ (or tab/CR), because
 *    names and emails come from a public form and a sheet will happily treat
 *    "=HYPERLINK(...)" as a formula.
 */

const RISKY = /^[=+\-@\t\r]/;

const cell = (v) => {
  if (v === null || v === undefined) return "";
  let s = Array.isArray(v) ? v.join(" | ") : String(v);
  if (RISKY.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

export function rowsToCsv(rows, columns) {
  const cols = columns && columns.length ? columns : [...new Set((rows || []).flatMap((r) => Object.keys(r)))];
  const head = cols.map(cell).join(",");
  const body = (rows || []).map((r) => cols.map((c) => cell(r[c])).join(","));
  return [head, ...body].join("\r\n");
}

export function downloadCsv(filename, rows, columns) {
  const csv = rowsToCsv(rows, columns);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return rows.length;
}
