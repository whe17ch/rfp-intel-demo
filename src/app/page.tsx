"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { rfps, customers, pipelineTrend, getBandColor } from "@/lib/data";

const kpis = [
  { label: "Total RFPs", value: "47", sub: "All time", icon: "📄" },
  { label: "Under Review", value: "12", sub: "Active pipeline", icon: "🔎" },
  { label: "Avg Risk Score", value: "64", sub: "Portfolio average", icon: "📈" },
  { label: "Knockout Rate", value: "18%", sub: "RFPs with knockouts", icon: "⚠️" },
];

const riskDist = { green: 22, amber: 16, red: 9 };
const total = riskDist.green + riskDist.amber + riskDist.red;

export default function Dashboard() {
  const maxTrend = Math.max(...pipelineTrend.map((t) => t.count));

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-white">Pipeline Dashboard</h1>
        <p className="text-slate-400 mt-1">Real-time overview of your RFP evaluation pipeline</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-navy-800 rounded-xl p-6 border border-navy-700"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{kpi.icon}</span>
              <span className="text-xs text-slate-500 uppercase tracking-wider">{kpi.sub}</span>
            </div>
            <div className="text-3xl font-bold text-white">{kpi.value}</div>
            <div className="text-sm text-slate-400 mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Risk Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-navy-800 rounded-xl p-6 border border-navy-700"
      >
        <h2 className="font-serif text-lg font-semibold text-white mb-4">Risk Distribution</h2>
        <div className="flex items-center gap-4 mb-3">
          <div className="flex-1 h-8 rounded-full overflow-hidden flex">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(riskDist.green / total) * 100}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-risk-green"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(riskDist.amber / total) * 100}%` }}
              transition={{ duration: 1, delay: 0.7 }}
              className="h-full bg-risk-amber"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(riskDist.red / total) * 100}%` }}
              transition={{ duration: 1, delay: 0.9 }}
              className="h-full bg-risk-red"
            />
          </div>
        </div>
        <div className="flex gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-risk-green" />
            <span className="text-slate-400">Green: {riskDist.green}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-risk-amber" />
            <span className="text-slate-400">Amber: {riskDist.amber}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-risk-red" />
            <span className="text-slate-400">Red: {riskDist.red}</span>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent RFPs Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden"
        >
          <div className="p-6 border-b border-navy-700">
            <h2 className="font-serif text-lg font-semibold text-white">Recent RFPs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left p-4">Customer</th>
                  <th className="text-left p-4">Project</th>
                  <th className="text-center p-4">Score</th>
                  <th className="text-center p-4">Status</th>
                  <th className="text-right p-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {rfps.slice(0, 8).map((rfp, i) => (
                  <motion.tr
                    key={rfp.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.05 }}
                    className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors cursor-pointer"
                  >
                    <td className="p-4">
                      <Link href={rfp.findings.length > 0 ? `/assessment/${rfp.id}` : "#"} className="text-white font-medium hover:text-accent-light transition-colors">
                        {rfp.customerName}
                      </Link>
                    </td>
                    <td className="p-4 text-slate-400 max-w-[200px] truncate">{rfp.project}</td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: getBandColor(rfp.band) }}
                        />
                        <span className="text-white font-medium">{rfp.compositeScore}</span>
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        rfp.status === "Reviewed"
                          ? "bg-risk-green/15 text-risk-green"
                          : rfp.status === "Under Review"
                          ? "bg-risk-amber/15 text-risk-amber"
                          : "bg-accent/15 text-accent-light"
                      }`}>
                        {rfp.status}
                      </span>
                    </td>
                    <td className="p-4 text-right text-slate-500">{rfp.date}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Customer Risk Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-navy-800 rounded-xl border border-navy-700 p-6"
        >
          <h2 className="font-serif text-lg font-semibold text-white mb-6">Customer Risk Heatmap</h2>
          <div className="space-y-3">
            {customers.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.08 }}
                className="flex items-center gap-4"
              >
                <span className="text-sm text-slate-300 w-24 truncate">{c.name}</span>
                <div className="flex-1 h-6 bg-navy-900 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${c.avgRisk}%` }}
                    transition={{ duration: 0.8, delay: 0.8 + i * 0.08 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: getBandColor(c.band) }}
                  />
                </div>
                <span className="text-sm text-white font-medium w-10 text-right">{c.avgRisk}</span>
                <span className="text-xs text-slate-500 w-16 text-right">{c.rfpCount} RFPs</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Pipeline Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-navy-800 rounded-xl border border-navy-700 p-6"
      >
        <h2 className="font-serif text-lg font-semibold text-white mb-6">Pipeline Trend — Monthly Inbound Volume</h2>
        <div className="flex items-end gap-2 h-40">
          {pipelineTrend.map((m, i) => (
            <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(m.count / maxTrend) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.9 + i * 0.05 }}
                className="w-full bg-accent/60 rounded-t-md hover:bg-accent transition-colors cursor-default min-h-[4px]"
                style={{ maxHeight: "100%" }}
              />
              <span className="text-[10px] text-slate-500">{m.month}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
