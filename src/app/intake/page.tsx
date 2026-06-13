"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface PipelineStep {
  id: string;
  label: string;
  processingText: string;
  resultText: string;
}

const pipelineSteps: PipelineStep[] = [
  {
    id: "classify", label: "Document Classification",
    processingText: "Classifying documents...",
    resultText: "3 documents identified: Main RFP, T&C Annex, Technical Specification",
  },
  {
    id: "ocr", label: "OCR Processing",
    processingText: "Running OCR...",
    resultText: "47 pages processed, 2 flagged for manual review",
  },
  {
    id: "language", label: "Language Detection",
    processingText: "Detecting language...",
    resultText: "Swedish (primary), English (T&C annex)",
  },
  {
    id: "extract", label: "Clause Extraction",
    processingText: "Extracting clauses...",
    resultText: "12 risk dimensions analyzed — 10 found, 1 silent, 1 absent",
  },
  {
    id: "score", label: "Risk Scoring",
    processingText: "Scoring...",
    resultText: "Composite score: 78 — Band: Green — No knockouts triggered",
  },
];

const extractedFindings = [
  { dim: "D1 Payment Terms", value: "Net 45 days, 5% retention", confidence: 97 },
  { dim: "D2 Liquidated Damages", value: "1%/week, capped at 10%", confidence: 99 },
  { dim: "D3 Liability", value: "Capped at 100%, no consequential", confidence: 96 },
  { dim: "D4 Warranty", value: "24 months, no bond", confidence: 94 },
  { dim: "D5 Scope & Changes", value: "Bilateral pricing per AB 04", confidence: 92 },
  { dim: "D7 Termination", value: "30 days notice, compensation included", confidence: 91 },
];

export default function IntakePage() {
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [showFindings, setShowFindings] = useState(false);
  const [visibleFindings, setVisibleFindings] = useState(0);
  const [scoreValue, setScoreValue] = useState(0);
  const [complete, setComplete] = useState(false);

  const startProcessing = useCallback(() => {
    if (processing) return;
    setProcessing(true);
    setCurrentStep(0);
    setCompletedSteps([]);
    setShowFindings(false);
    setVisibleFindings(0);
    setScoreValue(0);
    setComplete(false);

    const runStep = (stepIndex: number) => {
      if (stepIndex >= pipelineSteps.length) {
        setComplete(true);
        return;
      }

      setCurrentStep(stepIndex);
      const delay = stepIndex === 3 ? 2500 : stepIndex === 4 ? 2000 : 1500;

      if (stepIndex === 3) {
        setShowFindings(true);
        extractedFindings.forEach((_, fi) => {
          setTimeout(() => setVisibleFindings((v) => v + 1), 400 * (fi + 1));
        });
      }

      if (stepIndex === 4) {
        const scoreTarget = 78;
        const steps = 30;
        for (let s = 0; s <= steps; s++) {
          setTimeout(() => {
            setScoreValue(Math.round((s / steps) * scoreTarget));
          }, (s / steps) * 1500);
        }
      }

      setTimeout(() => {
        setCompletedSteps((prev) => [...prev, pipelineSteps[stepIndex].id]);
        setTimeout(() => runStep(stepIndex + 1), 300);
      }, delay);
    };

    runStep(0);
  }, [processing]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-[16px] font-semibold tracking-tight">RFP Intake</h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">Upload an RFP package for automated analysis</p>
      </div>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={startProcessing}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-300 ${
          processing
            ? "border-[#6366F1]/50 bg-[#6366F1]/5"
            : "border-[var(--faint)] hover:border-[var(--muted)] hover:bg-[var(--surface)]"
        }`}
      >
        {!processing ? (
          <div className="space-y-3">
            <svg className="mx-auto h-10 w-10 text-[var(--muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <div>
              <p className="text-[13px] font-medium text-[var(--foreground)]">Drop RFP documents here</p>
              <p className="text-[12px] text-[var(--muted)] mt-1">PDF, DOCX, or scanned documents • Up to 100MB</p>
            </div>
            <button className="mt-3 px-5 py-2 rounded-md bg-[var(--foreground)] text-[var(--background)] text-[13px] font-medium hover:opacity-80 transition-opacity">
              Select Files or Click to Demo
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <svg className="mx-auto h-8 w-8 text-[var(--muted)] animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M2.985 19.644l3.181-3.182" />
            </svg>
            <p className="text-[13px] font-medium text-[var(--foreground)]">Processing: Karolinska_Ventilation_RFP_2024.pdf</p>
            <p className="text-[11px] text-[var(--muted)]">3 files • 47 pages • 4.2 MB</p>
          </div>
        )}
      </motion.div>

      {/* Processing Pipeline */}
      <AnimatePresence>
        {processing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-2"
          >
            {pipelineSteps.map((step, i) => {
              const isActive = currentStep === i && !completedSteps.includes(step.id);
              const isCompleted = completedSteps.includes(step.id);
              const isWaiting = currentStep < i;

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: isWaiting ? 0.3 : 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`rounded-lg border p-4 transition-all duration-300 ${
                    isActive
                      ? "border-[#6366F1] bg-[var(--surface)]"
                      : isCompleted
                      ? "border-[#22C55E]/30 bg-[var(--surface)]"
                      : "border-[var(--faint)] bg-[var(--surface)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-medium text-[var(--foreground)]">{step.label}</span>
                        {isActive && (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            className="w-3.5 h-3.5 border-2 border-[#6366F1] border-t-transparent rounded-full"
                          />
                        )}
                        {isCompleted && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-[#22C55E] text-[13px] font-bold"
                          >
                            ✓
                          </motion.span>
                        )}
                      </div>
                      <p className="text-[12px] text-[var(--muted)] mt-0.5">
                        {isActive ? step.processingText : isCompleted ? step.resultText : "Waiting..."}
                      </p>
                    </div>
                  </div>

                  {/* Extracted findings during extraction step */}
                  {step.id === "extract" && showFindings && (
                    <div className="mt-3 pl-0 space-y-1.5">
                      {extractedFindings.map((f, fi) => (
                        <motion.div
                          key={f.dim}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: fi < visibleFindings ? 1 : 0, y: fi < visibleFindings ? 0 : 10 }}
                          className="flex items-center gap-3 text-[12px]"
                        >
                          <span className="text-[#6366F1] font-mono text-[11px]">{f.dim.split(" ")[0]}</span>
                          <span className="text-[var(--muted)]">{f.dim.split(" ").slice(1).join(" ")}</span>
                          <span className="text-[var(--faint)]">→</span>
                          <span className="text-[var(--foreground)]">{f.value}</span>
                          <span className="text-[11px] text-[var(--muted)] ml-auto">{f.confidence}%</span>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Score animation during scoring step */}
                  {step.id === "score" && isActive && (
                    <div className="mt-3">
                      <div className="flex items-center gap-4">
                        <span className="text-[22px] font-semibold tracking-tight text-[var(--foreground)]">{scoreValue}</span>
                        <div className="flex-1 h-2 bg-[var(--background)] rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-[#22C55E]"
                            style={{ width: `${(scoreValue / 100) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Completion */}
            <AnimatePresence>
              {complete && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-lg border border-[#22C55E]/30 bg-[var(--surface)] p-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="text-[#22C55E] text-3xl mb-3"
                  >
                    ✓
                  </motion.div>
                  <h3 className="text-[14px] font-semibold text-[var(--foreground)]">Analysis Complete</h3>
                  <p className="text-[12px] text-[var(--muted)] mt-1">
                    Score: <span className="text-[#22C55E] font-semibold">78</span> • Band: <span className="text-[#22C55E]">Green</span>
                  </p>
                  <Link
                    href="/assessment/skanska-ventilation-2024"
                    className="inline-flex items-center gap-2 mt-4 px-5 py-2 rounded-md bg-[var(--foreground)] text-[var(--background)] text-[13px] font-medium hover:opacity-80 transition-opacity"
                  >
                    View Assessment →
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
