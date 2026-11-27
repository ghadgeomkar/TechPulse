import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Colors come from CSS variables so charts follow the light/dark theme without re-rendering.
const SERIES_COLOR = 'var(--color-chart-1)';
const axisProps = {
  tick: { fill: 'var(--color-text-muted)', fontSize: 12 },
  axisLine: false,
  tickLine: false,
};
const gridProps = { stroke: 'var(--color-grid)', strokeDasharray: '0', vertical: false };
const tooltipProps = {
  cursor: { fill: 'var(--color-surface-muted)' },
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 6,
    color: 'var(--color-text)',
    fontSize: 13,
  },
  labelStyle: { color: 'var(--color-text)', fontWeight: 600 },
  itemStyle: { color: 'var(--color-text)' },
};

export function TopDomainsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 32)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
        <CartesianGrid {...gridProps} vertical horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...axisProps} />
        <YAxis type="category" dataKey="domain" width={130} {...axisProps} />
        <Tooltip {...tooltipProps} formatter={(value) => [value, 'Stories']} />
        <Bar dataKey="count" name="Stories" fill={SERIES_COLOR} radius={[0, 4, 4, 0]} maxBarSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreDistributionChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -16 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip {...tooltipProps} formatter={(value) => [value, 'Stories']} />
        <Bar dataKey="count" name="Stories" fill={SERIES_COLOR} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StoriesPerHourChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -16 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey="hour" interval={3} {...axisProps} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip
          {...tooltipProps}
          cursor={{ stroke: 'var(--color-text-muted)', strokeWidth: 1 }}
          formatter={(value) => [value, 'Stories']}
        />
        <Line
          type="monotone"
          dataKey="count"
          name="Stories"
          stroke={SERIES_COLOR}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--color-surface)' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
