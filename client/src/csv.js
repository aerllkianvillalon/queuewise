// Builds a CSV file that Excel can open.
function toCell(value) {
  let text = String(value ?? '');
  // Excel can run a cell that starts with these characters as a formula.
  // Names are typed by users, so a leading apostrophe keeps them as plain text.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

// columns: [[heading, function(row)]]
export function toCsv(columns, rows) {
  const lines = [
    columns.map(([heading]) => toCell(heading)),
    ...rows.map((row) => columns.map(([, read]) => toCell(read(row)))),
  ];
  return lines.map((cells) => cells.join(',')).join('\r\n');
}

export function downloadCsv(fileName, csv) {
  // The byte order mark (\uFEFF) tells Excel the file is UTF-8, so names like "Niño" display correctly.
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
