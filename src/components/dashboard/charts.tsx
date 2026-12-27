"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { taka } from "@/lib/format";

type Series = { key: string; label: string; color?: string };
type Row = { month: string } & Record<string, string | number>;

const monthLabel = (key: string, long = false) =>
  new Date(`${key}-15T00:00:00Z`).toLocaleDateString("en-GB", { month: long ? "long" : "short", ...(long ? { year: "numeric" } : {}), timeZone: "UTC" });
const compact = (value: number) => value.toLocaleString("en", { notation: "compact", maximumFractionDigits: 1 });

export function MonthlyChart({ data, series, money }: { data: Row[]; series: Series[]; money?: boolean }) {
  const format = (value: number) => (money ? taka(value) : String(value));
  const isEmpty = data.every((row) => series.every((s) => !row[s.key]));
  if (isEmpty) return <p className="grid h-56 place-items-center text-muted">No activity in the last six months yet.</p>;
  return (
    <div>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#e6ebe7" />
            <XAxis dataKey="month" tickFormatter={(v) => monthLabel(v)} tickLine={false} axisLine={{ stroke: "#c4cfc8" }} tick={{ fill: "#55665d", fontSize: 13 }} />
            <YAxis allowDecimals={false} width={44} tickFormatter={compact} tickLine={false} axisLine={false} tick={{ fill: "#55665d", fontSize: 13 }} />
            <Tooltip
              cursor={{ fill: "#0a6a4a", fillOpacity: 0.07 }}
              formatter={(value, name) => [format(Number(value)), name]}
              labelFormatter={(label) => monthLabel(String(label), true)}
              itemStyle={{ color: "#12241d" }}
              contentStyle={{ border: "1px solid #d9e1db", borderRadius: 8, boxShadow: "0 6px 20px -8px rgb(18 36 29 / .25)" }}
            />
            {series.length > 1 && <Legend iconType="square" iconSize={10} formatter={(value) => <span style={{ color: "#12241d" }}>{value}</span>} />}
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color ?? "#0a6a4a"} radius={[4, 4, 0, 0]} maxBarSize={series.length > 1 ? 16 : 34} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="text-muted">Show as table</summary>
        <table className="mt-2 w-full tabular-nums">
          <thead><tr className="text-left text-muted"><th className="py-1 font-semibold">Month</th>{series.map((s) => <th key={s.key} className="py-1 text-right font-semibold">{s.label}</th>)}</tr></thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month} className="border-t border-line"><td className="py-1">{monthLabel(row.month, true)}</td>{series.map((s) => <td key={s.key} className="py-1 text-right">{format(Number(row[s.key]))}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

export function BarList({ rows }: { rows: { label: React.ReactNode; key: string; value: number; note?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className="py-8 text-center text-muted">Nothing to show yet.</p>;
  return (
    <ul className="grid gap-3.5">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3"><span>{row.label}</span><span className="text-sm text-muted tabular-nums">{row.note ?? row.value}</span></div>
          <div className="mt-1 h-2 rounded bg-paper" aria-hidden><div className="h-full rounded bg-leaf" style={{ width: `${Math.max((row.value / max) * 100, 1)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
