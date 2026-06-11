"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface PipelineStep {
  id: string;
  label: string;
  processingText: string;
  resultText: string;
  icon: string;
}

const pipelineSteps: PipelineStep[] = [
  {
    id: "classify", label: "Document Classification", icon: "📑",
    processingText: "Classifying documents...",
    resultText: "3 documents identified: Main RFP, T&C Annex, Technical Specification",
  },
  {
    id: "ocr", label: "OCR Processing", icon: "👁️",
    processingText: "Running OCR...",
    resultText: "47 pages processed, 2 flagged for manual review",
  },
  {
    id: "language", label: "Language Detection", icon: "🌐",
    processingText: "Detecting language...",
    resultText: "Swedish (primary), English (T&C annex)",
  },
  {
    id: "extract", label: "Clause Extraction", icon: "🔬",
    processingText: "Extracting clauses...",
    resultText: "12 risk dimensions analyzed — 10 found, 1 silent, 1 absent",
  },
  {
    id: "score", label: "Risk Scoring", icon: "📊",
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

      // Show findings during extraction step
      if (stepIndex === 3) {
        setShowFindings(true);
        extractedFindings.forEach((_, fi) => {
          setTimeout(() => setVisibleFindings((v) => v + 1), 400 * (fi + 1));
        });
      }

      // Animate score during scoring step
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
    <div className="p-6 lg:p-10 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-white">RFP Intake</h1>
        <p className="text-slate-400 mt-1">Upload an RFP package for automated analysis</p>
      </div>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={startProcessing}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
          processing
            ? "border-accent/50 bg-accent/5"
            : "border-navy-600 hover:border-accent/50 hover:bg-navy-800/50"
        }`}
      >
        {!processing ? (
          <div className="space-y-4">
            <div className="text-5xl">📄</div>
            <div>
              <p className="text-lg text-white font-medium">Drop RFP documents here</p>
              <p className="text-sm text-slate-500 mt-1">PDF, DOCX, or scanned documents • Up to 100MB</p>
            </div>
            <button className="mt-4 px-6 py-2.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-light transition-colors">
              Select Files or Click to Demo
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-4xl">⚙️</div>
            <p className="text-white font-medium">Processing: Karolinska_Ventilation_RFP_2024.pdf</p>
            <p className="text-xs text-slate-500">3 files • 47 pages • 4.2 MB</p>
          </div>
        )}
      </motion.div>

      {/* Processing Pipeline */}
      <AnimatePresence>
        {processing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-3"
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
                  className={`bg-navy-800 rounded-xl border p-5 transition-all duration-300 ${
                    isActive
                      ? "border-accent"
                      : isCompleted
                      ? "border-risk-green/30"
                      : "border-navy-700"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl">{step.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-white font-medium">{step.label}</span>
                        {isActive && (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full"
                          />
                        )}
                        {isCompleted && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-risk-green text-lg"
                          >
                            ✓
                          </motion.span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-0.5">
                        {isActive ? step.processingText : isCompleted ? step.resultText : "Waiting..."}
                      </p>
                    </div>
                  </div>

                  {/* Extracted findings during extraction step */}
                  {step.id === "extract" && showFindings && (
                    <div className="mt-4 pl-12 space-y-2">
                      {extractedFindings.map((f, fi) => (
                        <motion.div
                          key={f.dim}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: fi < visibleFindings ? 1 : 0, y: fi < visibleFindings ? 0 : 10 }}
                          className="flex items-center gap-3 text-sm"
                        >
                          <span className="text-accent-light font-mono text-xs">{f.dim.split(" ")[0]}</span>
                          <span className="text-slate-300">{f.dim.split(" ").slice(1).join(" ")}</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-white">{f.value}</span>
                          <span className="text-xs text-slate-500 ml-auto">{f.confidence}%</span>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Score animation during scoring step */}
                  {step.id === "score" && isActive && (
                    <div className="mt-4 pl-12">
                      <div className="flex items-center gap-4">
                        <span className="text-4xl font-bold text-white">{scoreValue}</span>
                        <div className="flex-1 h-3 bg-navy-900 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-risk-green"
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
                  className="bg-navy-800 rounded-xl border border-risk-green/30 p-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="text-5xl mb-4"
                  >
                    ✅
                  </motion.div>
                  <h3 className="text-xl font-semibold text-white">Analysis Complete</h3>
                  <p className="text-slate-400 mt-2">
                    Risk assessment generated • Score: <span className="text-risk-green font-bold">78</span> • Band: <span className="text-risk-green">Green</span>
                  </p>
                  <Link
                    href="/assessment/skanska-ventilation-2024"
                    className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-accent text-white rounded-lg font-medium hover:bg-accent-light transition-colors"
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
