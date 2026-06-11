"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { rfps, getBandColor, type DimensionFinding, type ReviewStatus } from "@/lib/data";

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
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-white">Review Workbench</h1>
        <p className="text-slate-400 mt-1">Confirm, correct, or reject AI-extracted findings</p>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr_320px] gap-6">
        {/* Left panel — RFP list */}
        <div className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden">
          <div className="p-4 border-b border-navy-700">
            <h2 className="text-sm font-medium text-white">Pending Review</h2>
          </div>
          <div className="space-y-1 p-2">
            {reviewableRfps.map((rfp) => (
              <button
                key={rfp.id}
                onClick={() => setSelectedRfpId(rfp.id)}
                className={`w-full text-left p-3 rounded-lg transition-all ${
                  selectedRfpId === rfp.id ? "bg-accent/15 border border-accent/30" : "hover:bg-navy-700 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getBandColor(rfp.band) }} />
                  <span className="text-sm text-white font-medium">{rfp.customerName}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1 truncate">{rfp.project}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    rfp.status === "Under Review" ? "bg-risk-amber/15 text-risk-amber" : "bg-risk-green/15 text-risk-green"
                  }`}>
                    {rfp.status}
                  </span>
                  <span className="text-xs text-slate-500">Score: {rfp.compositeScore}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center panel — Findings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-medium text-white">{selectedRfp?.customerName}</h2>
              <span className="text-xs text-slate-500">{selectedRfp?.project}</span>
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-white font-medium">{reviewedCount}</span> of <span className="text-white font-medium">{findings.length}</span> findings reviewed
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-navy-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent rounded-full"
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
                className={`bg-navy-800 rounded-xl border p-5 transition-all ${
                  status === "Confirmed" ? "border-risk-green/30" :
                  status === "Corrected" ? "border-risk-amber/30" :
                  status === "Rejected" ? "border-risk-red/30" :
                  f.isKnockout ? "border-risk-red knockout-pulse" : "border-navy-700"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-xs text-slate-500">{f.dimensionId}</span>
                      <span className="text-white font-medium text-sm">{f.dimensionName}</span>
                      {f.isKnockout && (
                        <span className="text-xs px-2 py-0.5 rounded bg-risk-red/20 text-risk-red font-bold">⚠ KNOCKOUT</span>
                      )}
                      {status !== "Pending" && (
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          status === "Confirmed" ? "bg-risk-green/15 text-risk-green" :
                          status === "Corrected" ? "bg-risk-amber/15 text-risk-amber" :
                          "bg-risk-red/15 text-risk-red"
                        }`}>
                          {status}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <textarea
                        defaultValue={f.extractedValue}
                        className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-accent resize-none"
                        rows={3}
                        autoFocus
                      />
                    ) : (
                      <p className="text-sm text-slate-300">{f.extractedValue}</p>
                    )}

                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-16 h-1 bg-navy-900 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${f.confidence}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500">{f.confidence}% confidence</span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setStatus(f.dimensionId, "Confirmed")}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all ${
                        status === "Confirmed" ? "bg-risk-green/20 text-risk-green" : "bg-navy-700 text-slate-400 hover:bg-risk-green/10 hover:text-risk-green"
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
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all ${
                        status === "Corrected" ? "bg-risk-amber/20 text-risk-amber" : "bg-navy-700 text-slate-400 hover:bg-risk-amber/10 hover:text-risk-amber"
                      }`}
                      title="Correct"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => setStatus(f.dimensionId, "Rejected")}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all ${
                        status === "Rejected" ? "bg-risk-red/20 text-risk-red" : "bg-navy-700 text-slate-400 hover:bg-risk-red/10 hover:text-risk-red"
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
          <div className="bg-navy-800 rounded-xl border border-navy-700 p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                disabled={!allReviewed}
                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  allReviewed
                    ? "bg-risk-green text-white hover:bg-risk-green/80"
                    : "bg-navy-700 text-slate-500 cursor-not-allowed"
                }`}
              >
                Approve Rating
              </button>
              {!allReviewed && (
                <span className="text-xs text-slate-500">Review all {findings.length} findings to approve</span>
              )}
            </div>
            <button
              onClick={() => setShowOverride(!showOverride)}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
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
                className="bg-navy-800 rounded-xl border border-risk-amber/30 p-5"
              >
                <h3 className="text-sm font-medium text-risk-amber mb-3">Override Rating — Justification Required</h3>
                <textarea
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Explain why you are overriding the system rating..."
                  className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-risk-amber resize-none"
                  rows={3}
                />
                <button
                  disabled={justification.length < 10}
                  className={`mt-3 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                    justification.length >= 10
                      ? "bg-risk-amber text-white hover:bg-risk-amber/80"
                      : "bg-navy-700 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  Submit Override
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right panel — Source Document */}
        <div className="bg-navy-800 rounded-xl border border-navy-700 overflow-hidden">
          <div className="p-4 border-b border-navy-700">
            <h2 className="text-sm font-medium text-white">Source Document</h2>
            <p className="text-xs text-slate-500 mt-0.5">{selectedRfp?.sourceDocumentTitle}</p>
          </div>
          <div className="p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto text-xs font-serif text-slate-400 leading-relaxed">
            {findings.slice(0, 6).map((f, i) => (
              <div key={i}>
                <h4 className="text-slate-300 font-bold uppercase text-[10px] tracking-wider mb-1">{f.dimensionName}</h4>
                <p className="bg-yellow-500/10 border-l-2 border-yellow-500/40 pl-3 py-1.5 rounded-r text-slate-300 cursor-pointer hover:bg-yellow-500/15 transition-colors">
                  {f.verbatimSource}
                </p>
                <p className="text-[9px] text-slate-600 mt-1">📄 {f.pageRef}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
