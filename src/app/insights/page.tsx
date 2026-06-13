"use client";

import { customers, riskTrend, dimensionFrequency, getBandColor } from "@/lib/data";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from "recharts";

const benchmarks = [
  { customer: "NCC", metric: "Payment terms", value: "90 days", median: "45 days", ratio: "2×", alert: true },
  { customer: "HOCHTIEF", metric: "Warranty period", value: "24 months", median: "24 months", ratio: "1×", alert: false },
  { customer: "Implenia", metric: "LD cap", value: "15%", median: "10%", ratio: "1.5×", alert: true },
  { customer: "Peab", metric: "Retention", value: "5%", median: "5%", ratio: "1×", alert: false },
  { customer: "NCC", metric: "Performance bond", value: "15%", median: "10%", ratio: "1.5×", alert: true },
];

const knockoutPrevalence = [
  { clause: "Uncapped liability", pct: 22 },
  { clause: "Uncapped LDs", pct: 18 },
  { clause: "No termination comp.", pct: 12 },
  { clause: "No force majeure", pct: 8 },
  { clause: "Unilateral scope changes", pct: 5 },
];

const dimFreqData = dimensionFrequency.map(d => ({
  name: d.name,
  trigger: d.triggerRate,
  knockout: d.knockoutRate,
}));

/* eslint-disable @typescript-eslint/no-explicit-any */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[var(--faint)] bg-[var(--background)] px-3 py-2 shadow-lg">
      <p className="text-[12px] font-medium text-[var(--foreground)] mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-[12px] text-[var(--muted)]">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: p.color }} />
          {p.dataKey}: {p.value}
        </p>
      ))}
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[16px] font-semibold tracking-tight">Portfolio Intelligence</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">Cross-pipeline analytics and term benchmarking</p>
      </div>

      {/* Term Benchmarking */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--faint)]">
          <h2 className="text-[14px] font-semibold">Term Benchmarking</h2>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">How do customer terms compare to pipeline norms?</p>
        </div>
        <div className="divide-y divide-[var(--faint)]">
          {benchmarks.map((b, i) => (
            <div key={i} className="px-4 py-3 flex items-center gap-4">
              <span className="text-[13px] text-[var(--foreground)] font-medium w-20">{b.customer}</span>
              <span className="text-[13px] text-[var(--muted)] w-32">{b.metric}</span>
              <div className="flex-1 flex items-center gap-3 text-[13px]">
                <span className="text-[var(--foreground)] font-medium">{b.value}</span>
                <span className="text-[var(--faint)]">—</span>
                <span className="text-[var(--muted)]">Median: {b.median}</span>
                <span className="text-[var(--faint)]">—</span>
                {b.alert ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#F59E0B]/10 text-[#F59E0B] font-medium">
                    ⚠ {b.ratio} above median
                  </span>
                ) : (
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#22C55E]/10 text-[#22C55E]">
                    ✓ At median
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Risk Trend */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4">
          <h2 className="text-[14px] font-semibold mb-4">Risk Score Trend — 12 Months</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={riskTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--faint)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} width={28} domain={[50, 80]} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="avgScore" stroke="#6366F1" strokeWidth={2} dot={{ fill: "#6366F1", r: 3 }} activeDot={{ r: 5, fill: "#6366F1" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dimension Frequency */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4">
          <h2 className="text-[14px] font-semibold mb-4">Dimension Trigger Frequency</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dimFreqData} layout="vertical" barSize={12}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--faint)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} width={100} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="trigger" stackId="a" fill="#F59E0B">
                  {dimFreqData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.trigger > 60 ? "#EF4444" : entry.trigger > 40 ? "#F59E0B" : "#22C55E"} opacity={0.8} />
                  ))}
                </Bar>
                <Bar dataKey="knockout" stackId="a" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 text-[10px] text-[var(--muted)]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#F59E0B]/80" /> Triggered</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#EF4444]" /> Knockout</span>
          </div>
        </div>
      </div>

      {/* Customer Comparison */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--faint)]">
          <h2 className="text-[14px] font-semibold">Customer Risk Comparison</h2>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[var(--faint)]">
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Customer</th>
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Country</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Avg Score</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Band</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">RFPs</th>
              <th className="py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Trend</th>
            </tr>
          </thead>
          <tbody>
            {[...customers].sort((a, b) => a.avgRisk - b.avgRisk).map((c) => (
              <tr
                key={c.id}
                className="border-b border-[var(--faint)] last:border-0 hover:bg-[var(--background)]/50 transition-colors"
              >
                <td className="py-2.5 px-4 font-medium">{c.name}</td>
                <td className="py-2.5 px-4 text-[var(--muted)]">{c.country}</td>
                <td className="py-2.5 px-4 text-center">
                  <span className="font-medium" style={{ color: getBandColor(c.band) }}>{c.avgRisk}</span>
                </td>
                <td className="py-2.5 px-4 text-center">
                  <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: getBandColor(c.band) }} />
                </td>
                <td className="py-2.5 px-4 text-center text-[var(--muted)]">{c.rfpCount}</td>
                <td className="py-2.5 px-4">
                  <svg width="60" height="20" className="inline-block">
                    <polyline
                      fill="none"
                      stroke={getBandColor(c.band)}
                      strokeWidth="1.5"
                      points={[0, 1, 2, 3, 4, 5].map((x) => {
                        const y = 10 + Math.sin(x + c.avgRisk * 0.1) * 6;
                        return `${x * 12},${y}`;
                      }).join(" ")}
                    />
                  </svg>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Knockout Prevalence */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4">
        <h2 className="text-[14px] font-semibold mb-1">Risky Clause Prevalence</h2>
        <p className="text-[12px] text-[var(--muted)] mb-4">Percentage of RFPs containing knockout-eligible clauses</p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={knockoutPrevalence} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--faint)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} domain={[0, 30]} unit="%" />
              <YAxis type="category" dataKey="clause" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} width={160} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="pct" fill="#EF4444" opacity={0.7} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
