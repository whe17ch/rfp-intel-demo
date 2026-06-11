"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { masterDataRecords } from "@/lib/data";

export default function MasterDataPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Group records by RFP
  const grouped = masterDataRecords.reduce<Record<string, typeof masterDataRecords>>((acc, r) => {
    if (!acc[r.rfpId]) acc[r.rfpId] = [];
    acc[r.rfpId].push(r);
    return acc;
  }, {});

  const validationIcon = (status: string) => {
    switch (status) {
      case "Validated": return <span className="text-risk-green">✓</span>;
      case "Fuzzy": return <span className="text-risk-amber">◐</span>;
      case "Conflict": return <span className="text-risk-red">✗</span>;
      default: return null;
    }
  };

  const validationColor = (status: string) => {
    switch (status) {
      case "Validated": return "text-risk-green";
      case "Fuzzy": return "text-risk-amber";
      case "Conflict": return "text-risk-red";
      default: return "text-slate-400";
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white">Master Data Export</h1>
          <p className="text-slate-400 mt-1">Structured records extracted from analyzed RFPs</p>
        </div>
        <div className="flex gap-3">
          <div className="relative group">
            <button className="px-4 py-2 bg-navy-700 text-slate-400 rounded-lg text-sm cursor-not-allowed">
              Export to CSV
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-navy-900 border border-navy-600 rounded-lg px-3 py-1.5 text-xs text-slate-400 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Coming Phase 2
            </div>
          </div>
          <div className="relative group">
            <button className="px-4 py-2 bg-navy-700 text-slate-400 rounded-lg text-sm cursor-not-allowed">
              Stage for ERP
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-navy-900 border border-navy-600 rounded-lg px-3 py-1.5 text-xs text-slate-400 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Coming Phase 2
            </div>
          </div>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Records", value: masterDataRecords.length, color: "text-white" },
          { label: "Validated Fields", value: masterDataRecords.filter(r => r.validationStatus === "Validated").length, color: "text-risk-green" },
          { label: "Needs Attention", value: masterDataRecords.filter(r => r.validationStatus !== "Validated").length, color: "text-risk-amber" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-navy-800 rounded-xl border border-navy-700 p-5"
          >
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Records table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden"
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-navy-700 text-xs uppercase tracking-wider text-slate-500">
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Project</th>
              <th className="text-left p-4">Field</th>
              <th className="text-left p-4">Value</th>
              <th className="text-center p-4">Confidence</th>
              <th className="text-center p-4">Validation</th>
              <th className="text-center p-4">Source</th>
            </tr>
          </thead>
          <tbody>
            {masterDataRecords.map((record, i) => (
              <>
                <motion.tr
                  key={record.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 + i * 0.03 }}
                  className="border-b border-navy-700/50 hover:bg-navy-700/20 transition-colors cursor-pointer"
                  onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}
                >
                  <td className="p-4 text-white font-medium">{record.customerName}</td>
                  <td className="p-4 text-slate-400 max-w-[160px] truncate">{record.project}</td>
                  <td className="p-4 text-slate-300">{record.field}</td>
                  <td className="p-4 text-white">{record.value}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-12 h-1.5 bg-navy-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${record.confidence}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{record.confidence}%</span>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 text-xs ${validationColor(record.validationStatus)}`}>
                      {validationIcon(record.validationStatus)}
                      {record.validationStatus}
                    </span>
                  </td>
                  <td className="p-4 text-center text-xs text-slate-500">{record.pageRef}</td>
                </motion.tr>

                {/* Expanded row */}
                <AnimatePresence>
                  {expandedRow === record.id && (
                    <tr key={`${record.id}-expanded`}>
                      <td colSpan={7}>
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-navy-900/50 p-5 border-b border-navy-700"
                        >
                          <div className="grid grid-cols-3 gap-6 text-sm">
                            <div>
                              <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-1">Source Document</h4>
                              <p className="text-slate-300">{record.source}</p>
                            </div>
                            <div>
                              <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-1">Page Reference</h4>
                              <p className="text-slate-300">{record.pageRef}</p>
                            </div>
                            <div>
                              <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-1">Provenance</h4>
                              <p className="text-slate-300">
                                Extracted from {record.source} at {record.pageRef} with {record.confidence}% confidence
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Legend */}
      <div className="flex gap-6 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="text-risk-green">✓</span> Validated — matched to existing master data</span>
        <span className="flex items-center gap-1.5"><span className="text-risk-amber">◐</span> Fuzzy — probable match, needs confirmation</span>
        <span className="flex items-center gap-1.5"><span className="text-risk-red">✗</span> Conflict — differs from existing records</span>
      </div>
    </div>
  );
}
