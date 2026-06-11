"use client";

import { motion } from "framer-motion";
import { customers, riskTrend, dimensionFrequency, getBandColor } from "@/lib/data";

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
  { clause: "No termination compensation", pct: 12 },
  { clause: "No force majeure", pct: 8 },
  { clause: "Unilateral scope changes", pct: 5 },
];

export default function InsightsPage() {
  const maxTrend = Math.max(...riskTrend.map(t => t.avgScore));
  const minTrend = Math.min(...riskTrend.map(t => t.avgScore));
  const range = maxTrend - minTrend || 1;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-white">Portfolio Intelligence</h1>
        <p className="text-slate-400 mt-1">Cross-pipeline analytics and term benchmarking</p>
      </div>

      {/* Term Benchmarking */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden"
      >
        <div className="p-6 border-b border-navy-700">
          <h2 className="font-serif text-lg font-semibold text-white">Term Benchmarking</h2>
          <p className="text-sm text-slate-500 mt-0.5">How do customer terms compare to pipeline norms?</p>
        </div>
        <div className="divide-y divide-navy-700">
          {benchmarks.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="p-5 flex items-center gap-6"
            >
              <span className="text-sm text-white font-medium w-24">{b.customer}</span>
              <span className="text-sm text-slate-400 w-36">{b.metric}</span>
              <div className="flex-1 flex items-center gap-3">
                <span className="text-sm text-white font-medium">{b.value}</span>
                <span className="text-slate-600">—</span>
                <span className="text-sm text-slate-400">Pipeline median: {b.median}</span>
                <span className="text-slate-600">—</span>
                {b.alert ? (
                  <span className="text-xs px-2 py-0.5 rounded bg-risk-amber/15 text-risk-amber font-medium">
                    ⚠ {b.ratio} above median
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded bg-risk-green/15 text-risk-green">
                    ✓ At median
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Risk Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-navy-800 rounded-xl border border-navy-700 p-6"
        >
          <h2 className="font-serif text-lg font-semibold text-white mb-6">Risk Score Trend — 12 Months</h2>
          <div className="relative h-48">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-6 w-8 flex flex-col justify-between text-[10px] text-slate-600">
              <span>{maxTrend}</span>
              <span>{Math.round((maxTrend + minTrend) / 2)}</span>
              <span>{minTrend}</span>
            </div>
            {/* Chart area */}
            <div className="ml-10 h-full flex items-end gap-1">
              {riskTrend.map((m, i) => {
                const pct = ((m.avgScore - minTrend) / range) * 80 + 20;
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.05 }}
                      className="w-full rounded-t-sm"
                      style={{
                        backgroundColor: m.avgScore >= 70 ? "#22C55E" : m.avgScore >= 50 ? "#F59E0B" : "#EF4444",
                        opacity: 0.7,
                      }}
                    />
                    <span className="text-[9px] text-slate-600">{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Dimension Frequency Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-navy-800 rounded-xl border border-navy-700 p-6"
        >
          <h2 className="font-serif text-lg font-semibold text-white mb-6">Dimension Trigger Frequency</h2>
          <div className="space-y-2">
            {dimensionFrequency.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.04 }}
                className="flex items-center gap-3"
              >
                <span className="font-mono text-[10px] text-slate-500 w-6">{d.id}</span>
                <span className="text-xs text-slate-400 w-28 truncate">{d.name}</span>
                <div className="flex-1 h-4 bg-navy-900 rounded-full overflow-hidden flex">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${d.triggerRate}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.04 }}
                    className="h-full rounded-l-full"
                    style={{
                      backgroundColor: d.triggerRate > 60 ? "#EF4444" : d.triggerRate > 40 ? "#F59E0B" : "#22C55E",
                      opacity: 0.8,
                    }}
                  />
                  {d.knockoutRate > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${d.knockoutRate}%` }}
                      transition={{ duration: 0.6, delay: 0.7 + i * 0.04 }}
                      className="h-full bg-risk-red"
                    />
                  )}
                </div>
                <span className="text-[10px] text-slate-500 w-10 text-right">{d.triggerRate}%</span>
              </motion.div>
            ))}
          </div>
          <div className="flex gap-4 mt-4 text-[10px] text-slate-600">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-risk-amber/80" /> Triggered</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-risk-red" /> Knockout</span>
          </div>
        </motion.div>
      </div>

      {/* Customer Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden"
      >
        <div className="p-6 border-b border-navy-700">
          <h2 className="font-serif text-lg font-semibold text-white">Customer Risk Comparison</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-navy-700 text-xs uppercase tracking-wider text-slate-500">
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Country</th>
              <th className="text-center p-4">Avg Risk Score</th>
              <th className="text-center p-4">Band</th>
              <th className="text-center p-4">RFP Count</th>
              <th className="p-4">Trend</th>
            </tr>
          </thead>
          <tbody>
            {[...customers].sort((a, b) => a.avgRisk - b.avgRisk).map((c, i) => (
              <motion.tr
                key={c.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                className="border-b border-navy-700/50 hover:bg-navy-700/20 transition-colors"
              >
                <td className="p-4 text-white font-medium">{c.name}</td>
                <td className="p-4 text-slate-400">{c.country}</td>
                <td className="p-4 text-center">
                  <span className="font-medium" style={{ color: getBandColor(c.band) }}>{c.avgRisk}</span>
                </td>
                <td className="p-4 text-center">
                  <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: getBandColor(c.band) }} />
                </td>
                <td className="p-4 text-center text-slate-400">{c.rfpCount}</td>
                <td className="p-4">
                  {/* Mini sparkline */}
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
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Risky Clause Prevalence */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-navy-800 rounded-xl border border-navy-700 p-6"
      >
        <h2 className="font-serif text-lg font-semibold text-white mb-6">Risky Clause Prevalence</h2>
        <p className="text-sm text-slate-500 mb-4">Percentage of RFPs containing knockout-eligible clauses</p>
        <div className="space-y-4">
          {knockoutPrevalence.map((k, i) => (
            <motion.div
              key={k.clause}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.08 }}
              className="flex items-center gap-4"
            >
              <span className="text-sm text-slate-300 w-52">{k.clause}</span>
              <div className="flex-1 h-6 bg-navy-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${k.pct}%` }}
                  transition={{ duration: 0.8, delay: 0.7 + i * 0.08 }}
                  className="h-full rounded-full bg-risk-red/70"
                />
              </div>
              <span className="text-sm text-risk-red font-medium w-10 text-right">{k.pct}%</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
