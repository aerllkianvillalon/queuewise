// columns: [{ key, label, render? }]
// On phones, CSS turns each row into a card and uses data-label as the heading.
export default function DataTable({ columns, rows, emptyText = 'No records found.' }) {
  if (!rows.length) return <p className="no-rows">{emptyText}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
