"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getRfpById, getBandColor, dimensions, type DimensionFinding } from "@/lib/data";

type Tab = "findings" | "breakdown" | "source";

function ScoreBadge({ score, band, size = "lg" }: { score: number; band: string; size?: "sm" | "lg" }) {
  const color = getBandColor(band as "Green" | "Amber" | "Red");
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${size === "lg" ? "text-2xl font-bold" : "text-sm font-medium"}`} style={{ borderColor: color, color }}>
      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
      {score}
    </div>
  );
}

function FindingCard({ finding, index }: { finding: DimensionFinding; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const color = getBandColor(finding.band);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-navy-800 rounded-xl border overflow-hidden cursor-pointer transition-all duration-200 ${
        finding.isKnockout ? "border-risk-red knockout-pulse" : "border-navy-700 hover:border-navy-600"
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono text-slate-500">{finding.dimensionId}</span>
              <h3 className="text-white font-medium">{finding.dimensionName}</h3>
              {finding.isKnockout && (
                <motion.span
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-xs px-2 py-0.5 rounded bg-risk-red/20 text-risk-red font-bold"
                >
                  ⚠ KNOCKOUT
                </motion.span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded ${
                finding.status === "Found" ? "bg-accent/15 text-accent-light" :
                finding.status === "Silent" ? "bg-risk-amber/15 text-risk-amber" :
                "bg-slate-500/15 text-slate-400"
              }`}>
                {finding.status}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{finding.extractedValue}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="text-xl font-bold" style={{ color }}>{finding.subScore}</div>
            <div className="w-20 h-1.5 bg-navy-900 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${finding.confidence}%` }}
                transition={{ duration: 0.8, delay: index * 0.05 }}
                className="h-full rounded-full bg-accent"
              />
            </div>
            <span className="text-[10px] text-slate-500">{finding.confidence}% conf.</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-navy-700"
          >
            <div className="p-5 space-y-4">
              {/* Source text */}
              <div>
                <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Source Text</h4>
                <blockquote className="border-l-2 border-accent pl-4 py-2 bg-navy-900/50 rounded-r text-sm text-slate-300 italic leading-relaxed">
                  &ldquo;{finding.verbatimSource}&rdquo;
                </blockquote>
                <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                  <span>📄</span> {finding.pageRef}
                </p>
              </div>

              {/* Deviation from standard */}
              {finding.companyStandard && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-1">Company Standard</h4>
                    <p className="text-sm text-slate-300">{finding.companyStandard}</p>
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-1">Deviation</h4>
                    <p className="text-sm" style={{ color: finding.band === "Green" ? "#22C55E" : finding.band === "Amber" ? "#F59E0B" : "#EF4444" }}>
                      {finding.deviation}
                    </p>
                  </div>
                </div>
              )}

              {/* Knockout reason */}
              {finding.isKnockout && finding.knockoutReason && (
                <div className="bg-risk-red/10 border border-risk-red/30 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-risk-red font-medium text-sm mb-1">
                    <span>⚠</span> Knockout Triggered
                  </div>
                  <p className="text-sm text-slate-300">{finding.knockoutReason}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ScoreBreakdown({ findings }: { findings: DimensionFinding[] }) {
  const knockouts = findings.filter(f => f.isKnockout);
  const weightedScore = Math.round(findings.reduce((sum, f) => {
    const dim = dimensions.find(d => d.id === f.dimensionId);
    return sum + (f.subScore * (dim?.weight || 0)) / 100;
  }, 0));

  return (
    <div className="space-y-6">
      {/* Knockouts alert */}
      {knockouts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-risk-red/10 border border-risk-red/30 rounded-xl p-6"
        >
          <h3 className="text-risk-red font-bold text-lg flex items-center gap-2 mb-3">
            <span>⚠</span> {knockouts.length} Knockout{knockouts.length > 1 ? "s" : ""} Triggered
          </h3>
          <div className="space-y-2">
            {knockouts.map(k => (
              <div key={k.dimensionId} className="flex items-center gap-3 text-sm">
                <span className="font-mono text-risk-red">{k.dimensionId}</span>
                <span className="text-slate-300">{k.dimensionName}</span>
                <span className="text-slate-500">—</span>
                <span className="text-risk-red">{k.knockoutReason}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-risk-red/20 text-sm text-slate-400">
            Weighted score: <span className="text-white font-medium">{weightedScore}</span> → After knockouts: <span className="text-risk-red font-bold">Capped at RED (34)</span>
          </div>
        </motion.div>
      )}

      {/* Dimension bars */}
      <div className="space-y-3">
        {findings.map((f, i) => {
          const dim = dimensions.find(d => d.id === f.dimensionId);
          const color = getBandColor(f.band);
          return (
            <motion.div
              key={f.dimensionId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3"
            >
              <span className="font-mono text-xs text-slate-500 w-8">{f.dimensionId}</span>
              <span className="text-sm text-slate-300 w-44 truncate">{f.dimensionName}</span>
              <div className="flex-1 h-5 bg-navy-900 rounded-full overflow-hidden relative">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${f.subScore}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>
              <span className="text-sm font-medium w-8 text-right" style={{ color }}>{f.subScore}</span>
              <span className="text-[10px] text-slate-500 w-12 text-right">w:{dim?.weight}%</span>
            </motion.div>
          );
        })}
      </div>

      {/* Composite */}
      {knockouts.length === 0 && (
        <div className="bg-navy-800 rounded-xl border border-navy-700 p-6 text-sm">
          <span className="text-slate-400">Composite calculation:</span>
          <span className="text-white font-medium ml-2">Weighted score: {weightedScore}</span>
          <span className="text-slate-500 mx-2">→</span>
          <span className="text-risk-green font-bold">Score: {weightedScore} (Green)</span>
        </div>
      )}
    </div>
  );
}

function SourceDocument({ findings }: { findings: DimensionFinding[] }) {
  const contractClauses = [
    { section: "1. GENERAL PROVISIONS", text: "This Agreement is entered into between the Employer and the Contractor for the execution of installation works as described in the Technical Specification annexed hereto." },
    { section: "2. SCOPE OF WORKS", text: "The Contractor shall perform and complete all ventilation installation works including supply, installation, testing and commissioning of HVAC systems for the hospital wing as detailed in the Technical Specification.", highlight: findings.find(f => f.dimensionId === "D5") },
    { section: "3. CONTRACT PRICE AND PAYMENT", text: findings[0]?.verbatimSource || "Payment terms as specified in the attached conditions.", highlight: findings.find(f => f.dimensionId === "D1") },
    { section: "4. TIME FOR COMPLETION", text: findings.find(f => f.dimensionId === "D10")?.verbatimSource || "The Works shall be completed by the Date for Completion as specified.", highlight: findings.find(f => f.dimensionId === "D10") },
    { section: "5. LIQUIDATED DAMAGES", text: findings.find(f => f.dimensionId === "D2")?.verbatimSource || "Delay penalties as specified.", highlight: findings.find(f => f.dimensionId === "D2") },
    { section: "6. LIABILITY AND INDEMNIFICATION", text: findings.find(f => f.dimensionId === "D3")?.verbatimSource || "Liability provisions as specified.", highlight: findings.find(f => f.dimensionId === "D3") },
    { section: "7. WARRANTY", text: findings.find(f => f.dimensionId === "D4")?.verbatimSource || "Warranty terms as specified.", highlight: findings.find(f => f.dimensionId === "D4") },
    { section: "8. TERMINATION", text: findings.find(f => f.dimensionId === "D7")?.verbatimSource || "Termination provisions as specified.", highlight: findings.find(f => f.dimensionId === "D7") },
    { section: "9. SECURITIES AND INSURANCE", text: findings.find(f => f.dimensionId === "D8")?.verbatimSource || "Security requirements as specified.", highlight: findings.find(f => f.dimensionId === "D8") },
    { section: "10. DISPUTE RESOLUTION", text: findings.find(f => f.dimensionId === "D11")?.verbatimSource || "Disputes shall be resolved as specified.", highlight: findings.find(f => f.dimensionId === "D11") },
  ];

  return (
    <div className="bg-navy-800 rounded-xl border border-navy-700 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 pb-6 border-b border-navy-700">
          <h3 className="font-serif text-xl text-white">General Conditions of Contract</h3>
          <p className="text-sm text-slate-500 mt-1">Simulated document view • Extracted clauses highlighted</p>
        </div>
        <div className="space-y-6 font-serif text-slate-300 leading-relaxed">
          {contractClauses.map((clause, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <h4 className="text-white font-bold text-sm mb-2 uppercase tracking-wider">{clause.section}</h4>
              <p className={`text-sm leading-7 ${clause.highlight ? "bg-yellow-500/10 border-l-2 border-yellow-500/50 pl-4 py-2 rounded-r cursor-pointer hover:bg-yellow-500/15 transition-colors" : ""}`}>
                {clause.text}
                {clause.highlight && (
                  <span className="block text-[10px] text-yellow-500/70 mt-1 font-sans">
                    📌 Linked to: {clause.highlight.dimensionId} {clause.highlight.dimensionName}
                  </span>
                )}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AssessmentPage() {
  const params = useParams();
  const rfp = getRfpById(params.id as string);
  const [activeTab, setActiveTab] = useState<Tab>("findings");

  if (!rfp) {
    return (
      <div className="p-10 text-center text-slate-400">
        <p className="text-2xl mb-2">🔍</p>
        <p>Assessment not found</p>
      </div>
    );
  }

  const bandColor = getBandColor(rfp.band);
  const tabs: { id: Tab; label: string }[] = [
    { id: "findings", label: "Findings" },
    { id: "breakdown", label: "Score Breakdown" },
    { id: "source", label: "Source Document" },
  ];

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="font-serif text-2xl lg:text-3xl font-bold text-white">{rfp.customerName}</h1>
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: bandColor }} />
          </div>
          <p className="text-slate-400">{rfp.project}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
            <span>📄 {rfp.documentCount} docs • {rfp.pageCount} pages</span>
            <span>🌐 {rfp.language}</span>
            <span>💰 {rfp.contractValue}</span>
            <span>📅 {rfp.date}</span>
          </div>
        </div>
        <ScoreBadge score={rfp.compositeScore} band={rfp.band} />
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 bg-navy-800 p-1 rounded-lg border border-navy-700 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-md text-sm transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-accent text-white font-medium"
                : "text-slate-400 hover:text-white hover:bg-navy-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {activeTab === "findings" && (
          <motion.div
            key="findings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {rfp.findings.map((f, i) => (
              <FindingCard key={f.dimensionId} finding={f} index={i} />
            ))}
          </motion.div>
        )}
        {activeTab === "breakdown" && (
          <motion.div key="breakdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ScoreBreakdown findings={rfp.findings} />
          </motion.div>
        )}
        {activeTab === "source" && (
          <motion.div key="source" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SourceDocument findings={rfp.findings} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
