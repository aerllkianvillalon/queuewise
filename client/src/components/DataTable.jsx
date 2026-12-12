import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

// Page buttons to show: always the first and last, plus the pages around the current one.
function pageList(page, pages) {
  const wanted = new Set([1, pages, page - 1, page, page + 1]);
  const list = [];
  let last = 0;
  for (let n = 1; n <= pages; n += 1) {
    if (!wanted.has(n)) continue;
    if (n - last > 1) list.push('gap' + n);
    list.push(n);
    last = n;
  }
  return list;
}

// columns: [{ key, label, render? }]
// pageSize: rows per page. 0 shows everything. The page buttons only appear when there is more than one page.
// Long lists can be paged by the server: pass total (all matching records), page and onPage, and
// rows is then only the current page.
// On phones, CSS turns each row into a card and uses data-label as the heading.
export default function DataTable({ columns, rows, emptyText = 'No records found.', pageSize = 0, total, page: serverPage, onPage }) {
  const [localPage, setLocalPage] = useState(1);
  const byServer = total !== undefined;
  const count = byServer ? total : rows.length;
  const page = byServer ? serverPage : localPage;
  const setPage = byServer ? onPage : setLocalPage;
  const pages = pageSize ? Math.max(1, Math.ceil(count / pageSize)) : 1;

  // Go back to page 1 when the list changes (new search, filter or tab).
  const firstId = rows[0]?.id;
  useEffect(() => { setLocalPage(1); }, [rows.length, firstId]);

  if (!rows.length) return <p className="no-rows">{emptyText}</p>;

  const current = Math.min(page, pages);
  const start = pageSize ? (current - 1) * pageSize : 0;
  const visible = pageSize && !byServer ? rows.slice(start, start + pageSize) : rows;

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          <span className="pager-info">Showing {start + 1}–{start + visible.length} of {count}</span>
          <div className="pager-buttons">
            <button type="button" className="pager-btn prev" disabled={current === 1}
              onClick={() => setPage(current - 1)} aria-label="Previous page"><Icon name="chevron" /></button>
            {pageList(current, pages).map((n) => (typeof n === 'string'
              ? <span key={n} className="pager-gap" aria-hidden="true">…</span>
              : <button key={n} type="button" className="pager-btn" aria-current={n === current ? 'page' : undefined}
                  onClick={() => setPage(n)}>{n}</button>))}
            <button type="button" className="pager-btn next" disabled={current === pages}
              onClick={() => setPage(current + 1)} aria-label="Next page"><Icon name="chevron" /></button>
          </div>
        </nav>
      )}
    </>
  );
}
