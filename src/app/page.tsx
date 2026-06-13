"use client";

import Link from "next/link";
import { rfps, customers, pipelineTrend, getBandColor } from "@/lib/data";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Cell,
} from "recharts";

const kpis = [
  { label: "Total RFPs", value: "47", sub: "All time" },
  { label: "Under Review", value: "12", sub: "Active pipeline" },
  { label: "Avg Risk Score", value: "64", sub: "Portfolio average" },
  { label: "Knockout Rate", value: "18%", sub: "RFPs with knockouts" },
];

const riskDistData = [
  { name: "Pipeline", green: 22, amber: 16, red: 9 },
];

const heatmapData = customers.map(c => ({
  name: c.name,
  green: c.band === "Green" ? c.rfpCount : Math.floor(c.rfpCount * 0.3),
  amber: c.band === "Amber" ? c.rfpCount : Math.floor(c.rfpCount * 0.2),
  red: c.band === "Red" ? c.rfpCount : Math.floor(c.rfpCount * 0.1),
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

export default function Dashboard() {
  return (
    <div>
      <h1 className="text-[16px] font-semibold tracking-tight mb-6">Pipeline Dashboard</h1>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 flex flex-col gap-1"
          >
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
              {kpi.label}
            </div>
            <div className="text-[22px] font-semibold tracking-tight text-[var(--foreground)]">
              {kpi.value}
            </div>
            <div className="text-[12px] text-[var(--muted)]">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Risk Distribution */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 mb-6">
        <h2 className="text-[14px] font-semibold mb-4">Risk Distribution</h2>
        <div className="h-16">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskDistData} layout="vertical" barSize={28}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="green" stackId="a" fill="#22C55E" radius={[4, 0, 0, 4]} />
              <Bar dataKey="amber" stackId="a" fill="#F59E0B" />
              <Bar dataKey="red" stackId="a" fill="#EF4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-6 mt-3 text-[12px] text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" /> Green: 22
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Amber: 16
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Red: 9
          </span>
        </div>
      </div>

      {/* Pipeline Trend */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 mb-6">
        <h2 className="text-[14px] font-semibold mb-4">Pipeline Trend — Monthly Inbound</h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pipelineTrend}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--faint)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} width={24} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#areaGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent RFPs Table */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--faint)]">
            <h2 className="text-[14px] font-semibold">Recent RFPs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--faint)]">
                  <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Customer</th>
                  <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Project</th>
                  <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Score</th>
                  <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Status</th>
                </tr>
              </thead>
              <tbody>
                {rfps.slice(0, 8).map((rfp) => (
                  <tr
                    key={rfp.id}
                    className="border-b border-[var(--faint)] last:border-0 hover:bg-[var(--background)]/50 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-medium">
                      <Link
                        href={rfp.findings.length > 0 ? `/assessment/${rfp.id}` : "#"}
                        className="hover:underline"
                      >
                        {rfp.customerName}
                      </Link>
                    </td>
                    <td className="py-2.5 px-4 text-[var(--muted)] max-w-[180px] truncate">{rfp.project}</td>
                    <td className="py-2.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full inline-block"
                          style={{ backgroundColor: getBandColor(rfp.band) }}
                        />
                        <span className="font-medium">{rfp.compositeScore}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`text-[11px] px-2 py-0.5 rounded-md ${
                        rfp.status === "Reviewed"
                          ? "bg-[#22C55E]/10 text-[#22C55E]"
                          : rfp.status === "Under Review"
                          ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                          : "bg-[#6366F1]/10 text-[#6366F1]"
                      }`}>
                        {rfp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Risk Heatmap */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4">
          <h2 className="text-[14px] font-semibold mb-4">Customer Risk Heatmap</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={heatmapData} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--faint)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} width={72} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="green" stackId="a" fill="#22C55E" radius={[0, 0, 0, 0]} />
                <Bar dataKey="amber" stackId="a" fill="#F59E0B" />
                <Bar dataKey="red" stackId="a" fill="#EF4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
