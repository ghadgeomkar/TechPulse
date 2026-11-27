import ErrorBoundary from '../../components/ErrorBoundary';

// Each chart gets its own error boundary and a data table, so the numbers are readable without the chart.
export default function ChartCard({ title, description, columns, rows, children }) {
  return (
    <section className="chart-card">
      <h2 className="chart-card__title">{title}</h2>
      {description && <p className="chart-card__description">{description}</p>}
      <ErrorBoundary title="This chart failed to render">
        <div className="chart-card__plot">{children}</div>
      </ErrorBoundary>
      <details className="chart-card__table">
        <summary>Show data table</summary>
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.key}>{row[column.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
