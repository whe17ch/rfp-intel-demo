"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { masterDataRecords } from "@/lib/data";

export default function MasterDataPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const validationIcon = (status: string) => {
    switch (status) {
      case "Validated": return <span className="text-[#22C55E]">✓</span>;
      case "Fuzzy": return <span className="text-[#F59E0B]">◐</span>;
      case "Conflict": return <span className="text-[#EF4444]">✗</span>;
      default: return null;
    }
  };

  const validationColor = (status: string) => {
    switch (status) {
      case "Validated": return "text-[#22C55E]";
      case "Fuzzy": return "text-[#F59E0B]";
      case "Conflict": return "text-[#EF4444]";
      default: return "text-[var(--muted)]";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[16px] font-semibold tracking-tight">Master Data Export</h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">Structured records extracted from analyzed RFPs</p>
        </div>
        <div className="flex gap-2">
          <div className="relative group">
            <button className="px-3 py-1.5 rounded-md bg-[var(--surface)] border border-[var(--faint)] text-[var(--muted)] text-[13px] cursor-not-allowed">
              Export to CSV
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[var(--background)] border border-[var(--faint)] rounded-md px-3 py-1.5 text-[11px] text-[var(--muted)] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
              Coming Phase 2
            </div>
          </div>
          <div className="relative group">
            <button className="px-3 py-1.5 rounded-md bg-[var(--surface)] border border-[var(--faint)] text-[var(--muted)] text-[13px] cursor-not-allowed">
              Stage for ERP
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[var(--background)] border border-[var(--faint)] rounded-md px-3 py-1.5 text-[11px] text-[var(--muted)] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
              Coming Phase 2
            </div>
          </div>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Records", value: masterDataRecords.length, color: "var(--foreground)" },
          { label: "Validated Fields", value: masterDataRecords.filter(r => r.validationStatus === "Validated").length, color: "#22C55E" },
          { label: "Needs Attention", value: masterDataRecords.filter(r => r.validationStatus !== "Validated").length, color: "#F59E0B" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 flex flex-col gap-1"
          >
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">{stat.label}</div>
            <div className="text-[22px] font-semibold tracking-tight" style={{ color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Records table */}
      <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[var(--faint)]">
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Customer</th>
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Project</th>
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Field</th>
              <th className="text-left py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Value</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Confidence</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Validation</th>
              <th className="text-center py-2 px-4 text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">Source</th>
            </tr>
          </thead>
          <tbody>
            {masterDataRecords.map((record) => (
              <>
                <tr
                  key={record.id}
                  className="border-b border-[var(--faint)] last:border-0 hover:bg-[var(--background)]/50 transition-colors cursor-pointer"
                  onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}
                >
                  <td className="py-2.5 px-4 font-medium">{record.customerName}</td>
                  <td className="py-2.5 px-4 text-[var(--muted)] max-w-[150px] truncate">{record.project}</td>
                  <td className="py-2.5 px-4 text-[var(--muted)]">{record.field}</td>
                  <td className="py-2.5 px-4 text-[var(--foreground)]">{record.value}</td>
                  <td className="py-2.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-12 h-1 bg-[var(--background)] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6366F1]"
                          style={{ width: `${record.confidence}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[var(--muted)]">{record.confidence}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 text-[11px] ${validationColor(record.validationStatus)}`}>
                      {validationIcon(record.validationStatus)}
                      {record.validationStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-center text-[11px] text-[var(--muted)]">{record.pageRef}</td>
                </tr>

                <AnimatePresence>
                  {expandedRow === record.id && (
                    <tr key={`${record.id}-expanded`}>
                      <td colSpan={7}>
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-[var(--background)]/50 p-4 border-b border-[var(--faint)]"
                        >
                          <div className="grid grid-cols-3 gap-6 text-[13px]">
                            <div>
                              <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">Source Document</h4>
                              <p className="text-[var(--foreground)]">{record.source}</p>
                            </div>
                            <div>
                              <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">Page Reference</h4>
                              <p className="text-[var(--foreground)]">{record.pageRef}</p>
                            </div>
                            <div>
                              <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">Provenance</h4>
                              <p className="text-[var(--muted)]">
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
      </div>

      {/* Legend */}
      <div className="flex gap-6 text-[11px] text-[var(--muted)]">
        <span className="flex items-center gap-1.5"><span className="text-[#22C55E]">✓</span> Validated — matched to existing master data</span>
        <span className="flex items-center gap-1.5"><span className="text-[#F59E0B]">◐</span> Fuzzy — probable match, needs confirmation</span>
        <span className="flex items-center gap-1.5"><span className="text-[#EF4444]">✗</span> Conflict — differs from existing records</span>
      </div>
    </div>
  );
}
