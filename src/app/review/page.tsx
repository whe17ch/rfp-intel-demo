"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { rfps, getBandColor, type ReviewStatus } from "@/lib/data";

const reviewableRfps = rfps.filter(r => r.findings.length > 0);

export default function ReviewPage() {
  const [selectedRfpId, setSelectedRfpId] = useState(reviewableRfps[0]?.id);
  const [reviewStatuses, setReviewStatuses] = useState<Record<string, Record<string, ReviewStatus>>>({});
  const [editingFinding, setEditingFinding] = useState<string | null>(null);
  const [showOverride, setShowOverride] = useState(false);
  const [justification, setJustification] = useState("");

  const selectedRfp = rfps.find(r => r.id === selectedRfpId);
  const findings = selectedRfp?.findings || [];

  const getStatus = (dimId: string): ReviewStatus => {
    return reviewStatuses[selectedRfpId]?.[dimId] || "Pending";
  };

  const setStatus = (dimId: string, status: ReviewStatus) => {
    setReviewStatuses(prev => ({
      ...prev,
      [selectedRfpId]: { ...prev[selectedRfpId], [dimId]: status },
    }));
    if (status !== "Corrected") setEditingFinding(null);
  };

  const reviewedCount = findings.filter(f => getStatus(f.dimensionId) !== "Pending").length;
  const allReviewed = reviewedCount === findings.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[16px] font-semibold tracking-tight">Review Workbench</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">Confirm, correct, or reject AI-extracted findings</p>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr_300px] gap-6">
        {/* Left panel — RFP list */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
          <div className="p-3 border-b border-[var(--faint)]">
            <h2 className="text-[13px] font-medium text-[var(--foreground)]">Pending Review</h2>
          </div>
          <div className="space-y-0.5 p-2">
            {reviewableRfps.map((rfp) => (
              <button
                key={rfp.id}
                onClick={() => setSelectedRfpId(rfp.id)}
                className={`w-full text-left p-3 rounded-md transition-all ${
                  selectedRfpId === rfp.id
                    ? "bg-[var(--background)] border border-[var(--faint)]"
                    : "hover:bg-[var(--background)]/50 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getBandColor(rfp.band) }} />
                  <span className="text-[13px] text-[var(--foreground)] font-medium">{rfp.customerName}</span>
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-1 truncate">{rfp.project}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    rfp.status === "Under Review" ? "bg-[#F59E0B]/10 text-[#F59E0B]" : "bg-[#22C55E]/10 text-[#22C55E]"
                  }`}>
                    {rfp.status}
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">Score: {rfp.compositeScore}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center panel — Findings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-[14px] font-medium text-[var(--foreground)]">{selectedRfp?.customerName}</h2>
              <span className="text-[11px] text-[var(--muted)]">{selectedRfp?.project}</span>
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              <span className="text-[var(--foreground)] font-medium">{reviewedCount}</span> of <span className="text-[var(--foreground)] font-medium">{findings.length}</span> reviewed
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-[var(--faint)] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#6366F1] rounded-full"
              animate={{ width: `${findings.length > 0 ? (reviewedCount / findings.length) * 100 : 0}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {findings.map((f, i) => {
            const status = getStatus(f.dimensionId);
            const isEditing = editingFinding === f.dimensionId;

            return (
              <motion.div
                key={f.dimensionId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`rounded-lg border bg-[var(--surface)] p-4 transition-all ${
                  status === "Confirmed" ? "border-[#22C55E]/30" :
                  status === "Corrected" ? "border-[#F59E0B]/30" :
                  status === "Rejected" ? "border-[#EF4444]/30" :
                  f.isKnockout ? "border-[#EF4444] knockout-pulse" : "border-[var(--faint)]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-mono text-[11px] text-[var(--muted)]">{f.dimensionId}</span>
                      <span className="text-[13px] text-[var(--foreground)] font-medium">{f.dimensionName}</span>
                      {f.isKnockout && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EF4444]/15 text-[#EF4444] font-bold">⚠ KNOCKOUT</span>
                      )}
                      {status !== "Pending" && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-md ${
                          status === "Confirmed" ? "bg-[#22C55E]/10 text-[#22C55E]" :
                          status === "Corrected" ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                          "bg-[#EF4444]/10 text-[#EF4444]"
                        }`}>
                          {status}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <textarea
                        defaultValue={f.extractedValue}
                        className="w-full bg-[var(--background)] border border-[var(--faint)] rounded-md p-3 text-[13px] text-[var(--foreground)] focus:outline-none focus:border-[var(--muted)] resize-none"
                        rows={3}
                        autoFocus
                      />
                    ) : (
                      <p className="text-[13px] text-[var(--muted)]">{f.extractedValue}</p>
                    )}

                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-16 h-1 bg-[var(--background)] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#6366F1]" style={{ width: `${f.confidence}%` }} />
                      </div>
                      <span className="text-[10px] text-[var(--muted)]">{f.confidence}% confidence</span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => setStatus(f.dimensionId, "Confirmed")}
                      className={`w-8 h-8 rounded-md flex items-center justify-center text-[12px] transition-all ${
                        status === "Confirmed" ? "bg-[#22C55E]/15 text-[#22C55E]" : "bg-[var(--background)] text-[var(--muted)] hover:bg-[#22C55E]/10 hover:text-[#22C55E]"
                      }`}
                      title="Confirm"
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => {
                        setEditingFinding(f.dimensionId);
                        setStatus(f.dimensionId, "Corrected");
                      }}
                      className={`w-8 h-8 rounded-md flex items-center justify-center text-[12px] transition-all ${
                        status === "Corrected" ? "bg-[#F59E0B]/15 text-[#F59E0B]" : "bg-[var(--background)] text-[var(--muted)] hover:bg-[#F59E0B]/10 hover:text-[#F59E0B]"
                      }`}
                      title="Correct"
                    >
                      ✏
                    </button>
                    <button
                      onClick={() => setStatus(f.dimensionId, "Rejected")}
                      className={`w-8 h-8 rounded-md flex items-center justify-center text-[12px] transition-all ${
                        status === "Rejected" ? "bg-[#EF4444]/15 text-[#EF4444]" : "bg-[var(--background)] text-[var(--muted)] hover:bg-[#EF4444]/10 hover:text-[#EF4444]"
                      }`}
                      title="Reject"
                    >
                      ✗
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Bottom bar */}
          <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                disabled={!allReviewed}
                className={`px-5 py-2 rounded-md text-[13px] font-medium transition-all ${
                  allReviewed
                    ? "bg-[#22C55E] text-white hover:bg-[#22C55E]/80"
                    : "bg-[var(--faint)] text-[var(--muted)] cursor-not-allowed"
                }`}
              >
                Approve Rating
              </button>
              {!allReviewed && (
                <span className="text-[11px] text-[var(--muted)]">Review all {findings.length} findings to approve</span>
              )}
            </div>
            <button
              onClick={() => setShowOverride(!showOverride)}
              className="text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              Override Rating ▾
            </button>
          </div>

          {/* Override section */}
          <AnimatePresence>
            {showOverride && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="rounded-lg border border-[#F59E0B]/30 bg-[var(--surface)] p-4"
              >
                <h3 className="text-[13px] font-medium text-[#F59E0B] mb-3">Override Rating — Justification Required</h3>
                <textarea
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Explain why you are overriding the system rating..."
                  className="w-full bg-[var(--background)] border border-[var(--faint)] rounded-md p-3 text-[13px] text-[var(--foreground)] focus:outline-none focus:border-[#F59E0B] resize-none"
                  rows={3}
                />
                <button
                  disabled={justification.length < 10}
                  className={`mt-3 px-5 py-2 rounded-md text-[13px] font-medium transition-all ${
                    justification.length >= 10
                      ? "bg-[#F59E0B] text-white hover:bg-[#F59E0B]/80"
                      : "bg-[var(--faint)] text-[var(--muted)] cursor-not-allowed"
                  }`}
                >
                  Submit Override
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right panel — Source Document */}
        <div className="rounded-lg border border-[var(--faint)] bg-[var(--surface)] overflow-hidden">
          <div className="p-3 border-b border-[var(--faint)]">
            <h2 className="text-[13px] font-medium text-[var(--foreground)]">Source Document</h2>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">{selectedRfp?.sourceDocumentTitle}</p>
          </div>
          <div className="p-3 space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto text-[12px] text-[var(--muted)] leading-relaxed">
            {findings.slice(0, 6).map((f, i) => (
              <div key={i}>
                <h4 className="text-[var(--foreground)] font-medium text-[10px] uppercase tracking-wider mb-1">{f.dimensionName}</h4>
                <p className="bg-[#F59E0B]/5 border-l-2 border-[#F59E0B]/30 pl-3 py-1.5 rounded-r text-[var(--muted)] cursor-pointer hover:bg-[#F59E0B]/10 transition-colors">
                  {f.verbatimSource}
                </p>
                <p className="text-[10px] text-[var(--muted)] mt-1">📄 {f.pageRef}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
