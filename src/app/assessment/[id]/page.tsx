"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getRfpById, getBandColor, dimensions, type DimensionFinding } from "@/lib/data";

type Tab = "findings" | "breakdown" | "source";

function ScoreBadge({ score, band, size = "lg" }: { score: number; band: string; size?: "sm" | "lg" }) {
  const color = getBandColor(band as "Green" | "Amber" | "Red");
  return (
    <div
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${
        size === "lg" ? "text-[22px] font-semibold tracking-tight" : "text-[13px] font-medium"
      }`}
      style={{ borderColor: color, color }}
    >
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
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
      className={`rounded-lg border overflow-hidden cursor-pointer transition-all duration-200 bg-[var(--surface)] ${
        finding.isKnockout ? "border-[#EF4444] knockout-pulse" : "border-[var(--faint)] hover:border-[var(--muted)]"
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-mono text-[var(--muted)]">{finding.dimensionId}</span>
              <h3 className="text-[13px] font-medium text-[var(--foreground)]">{finding.dimensionName}</h3>
              {finding.isKnockout && (
                <motion.span
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-[#EF4444]/15 text-[#EF4444] font-bold"
                >
                  ⚠ KNOCKOUT
                </motion.span>
              )}
              <span className={`text-[11px] px-2 py-0.5 rounded-md ${
                finding.status === "Found" ? "bg-[#6366F1]/10 text-[#6366F1]" :
                finding.status === "Silent" ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                "bg-[var(--faint)] text-[var(--muted)]"
              }`}>
                {finding.status}
              </span>
            </div>
            <p className="text-[13px] text-[var(--muted)] leading-relaxed">{finding.extractedValue}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="text-[18px] font-semibold tracking-tight" style={{ color }}>{finding.subScore}</div>
            <div className="w-16 h-1 bg-[var(--background)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${finding.confidence}%` }}
                transition={{ duration: 0.8, delay: index * 0.05 }}
                className="h-full rounded-full bg-[#6366F1]"
              />
            </div>
            <span className="text-[10px] text-[var(--muted)]">{finding.confidence}% conf.</span>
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
            className="border-t border-[var(--faint)]"
          >
            <div className="p-4 space-y-4">
              <div>
                <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-2">Source Text</h4>
                <blockquote className="border-l-2 border-[#6366F1] pl-4 py-2 bg-[var(--background)]/50 rounded-r text-[13px] text-[var(--muted)] italic leading-relaxed">
                  &ldquo;{finding.verbatimSource}&rdquo;
                </blockquote>
                <p className="text-[11px] text-[var(--muted)] mt-1.5">📄 {finding.pageRef}</p>
              </div>

              {finding.companyStandard && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">Company Standard</h4>
                    <p className="text-[13px] text-[var(--muted)]">{finding.companyStandard}</p>
                  </div>
                  <div>
                    <h4 className="text-[11px] uppercase tracking-wider text-[var(--muted)] mb-1">Deviation</h4>
                    <p className="text-[13px]" style={{ color: getBandColor(finding.band) }}>
                      {finding.deviation}
                    </p>
                  </div>
                </div>
              )}

              {finding.isKnockout && finding.knockoutReason && (
                <div className="bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-[#EF4444] font-medium text-[13px] mb-1">
                    ⚠ Knockout Triggered
                  </div>
                  <p className="text-[13px] text-[var(--muted)]">{finding.knockoutReason}</p>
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
      {knockouts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-lg p-5"
        >
          <h3 className="text-[#EF4444] font-semibold text-[14px] flex items-center gap-2 mb-3">
            ⚠ {knockouts.length} Knockout{knockouts.length > 1 ? "s" : ""} Triggered
          </h3>
          <div className="space-y-2">
            {knockouts.map(k => (
              <div key={k.dimensionId} className="flex items-center gap-3 text-[13px]">
                <span className="font-mono text-[#EF4444]">{k.dimensionId}</span>
                <span className="text-[var(--muted)]">{k.dimensionName}</span>
                <span className="text-[var(--faint)]">—</span>
                <span className="text-[#EF4444]">{k.knockoutReason}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-[#EF4444]/10 text-[12px] text-[var(--muted)]">
            Weighted score: <span className="text-[var(--foreground)] font-medium">{weightedScore}</span> → After knockouts: <span className="text-[#EF4444] font-semibold">Capped at RED (34)</span>
          </div>
        </motion.div>
      )}

      <div className="space-y-2">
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
              <span className="font-mono text-[11px] text-[var(--muted)] w-8">{f.dimensionId}</span>
              <span className="text-[13px] text-[var(--muted)] w-44 truncate">{f.dimensionName}</span>
              <div className="flex-1 h-4 bg-[var(--background)] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${f.subScore}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>
              <span className="text-[13px] font-medium w-8 text-right" style={{ color }}>{f.subScore}</span>
              <span className="text-[11px] text-[var(--muted)] w-12 text-right">w:{dim?.weight}%</span>
            </motion.div>
          );
        })}
      </div>

      {knockouts.length === 0 && (
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 text-[13px]">
          <span className="text-[var(--muted)]">Composite calculation:</span>
          <span className="text-[var(--foreground)] font-medium ml-2">Weighted score: {weightedScore}</span>
          <span className="text-[var(--muted)] mx-2">→</span>
          <span className="text-[#22C55E] font-semibold">Score: {weightedScore} (Green)</span>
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
    <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6 pb-4 border-b border-[var(--faint)]">
          <h3 className="text-[16px] font-semibold text-[var(--foreground)]">General Conditions of Contract</h3>
          <p className="text-[12px] text-[var(--muted)] mt-1">Simulated document view • Extracted clauses highlighted</p>
        </div>
        <div className="space-y-5 text-[var(--muted)] leading-relaxed">
          {contractClauses.map((clause, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <h4 className="text-[var(--foreground)] font-semibold text-[11px] mb-2 uppercase tracking-wider">{clause.section}</h4>
              <p className={`text-[13px] leading-7 ${clause.highlight ? "bg-[#F59E0B]/5 border-l-2 border-[#F59E0B]/40 pl-4 py-2 rounded-r cursor-pointer hover:bg-[#F59E0B]/10 transition-colors" : ""}`}>
                {clause.text}
                {clause.highlight && (
                  <span className="block text-[10px] text-[#F59E0B]/70 mt-1">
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
      <div className="py-20 text-center text-[var(--muted)]">
        <p className="text-[14px]">Assessment not found</p>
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
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-[16px] font-semibold tracking-tight text-[var(--foreground)]">{rfp.customerName}</h1>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: bandColor }} />
          </div>
          <p className="text-[13px] text-[var(--muted)]">{rfp.project}</p>
          <div className="flex items-center gap-4 mt-1.5 text-[11px] text-[var(--muted)]">
            <span>{rfp.documentCount} docs • {rfp.pageCount} pages</span>
            <span>{rfp.language}</span>
            <span>{rfp.contractValue}</span>
            <span>{rfp.date}</span>
          </div>
        </div>
        <ScoreBadge score={rfp.compositeScore} band={rfp.band} />
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-0.5 bg-[var(--surface)] p-0.5 rounded-lg border border-[var(--faint)] w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-md text-[13px] transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-[var(--foreground)] text-[var(--background)] font-medium"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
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
            className="space-y-2"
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
