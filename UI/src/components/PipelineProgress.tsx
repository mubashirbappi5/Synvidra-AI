"use client";

import {
  Download,
  AudioWaveform,
  FileText,
  ListChecks,
  Database,
  Check,
  Loader2,
  Youtube,
  FileAudio,
} from "lucide-react";

interface PipelineProgressProps {
  sourceType: string;
  sourceValue: string;
  currentStep: string | null;
}

const STAGES = [
  {
    key: "audio",
    title: "Fetching & Preparing Audio",
    subtitle: "Downloading source and converting to 16kHz Whisper-ready chunks",
    icon: Download,
  },
  {
    key: "transcribe",
    title: "Transcribing Speech",
    subtitle: "Running Whisper neural speech-to-text across audio chunks",
    icon: AudioWaveform,
  },
  {
    key: "summarize",
    title: "Generating Title & Summary",
    subtitle: "Synthesizing concise executive bullet points with Qwen",
    icon: FileText,
  },
  {
    key: "extract",
    title: "Extracting Insights",
    subtitle: "Identifying action items, key decisions, and open questions",
    icon: ListChecks,
  },
  {
    key: "rag",
    title: "Building Knowledge Base",
    subtitle: "Embedding transcript chunks into ChromaDB for interactive Q&A",
    icon: Database,
  },
] as const;

function getStepIndex(step: string | null): number {
  if (!step || step === "pending") return 0;
  if (step === "done") return STAGES.length;
  const idx = STAGES.findIndex((s) => s.key === step);
  return idx === -1 ? 0 : idx;
}

export function PipelineProgress({
  sourceType,
  sourceValue,
  currentStep,
}: PipelineProgressProps) {
  const activeIdx = getStepIndex(currentStep);
  const progressPct = Math.min(
    100,
    Math.round(((activeIdx + 0.5) / STAGES.length) * 100)
  );

  return (
    <div className="relative flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center px-4 py-10">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute top-1/3 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-xl shadow-zinc-200/60 backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-2xl dark:shadow-black/50 sm:p-8">
        {/* Top Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-500/20 ring-1 ring-violet-500/30">
              <span className="absolute inset-0 animate-ping rounded-2xl bg-violet-500/20 [animation-duration:2.2s]" />
              <Loader2 className="h-5 w-5 animate-spin text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                Processing Pipeline
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {sourceType === "youtube" ? (
                  <Youtube className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                ) : (
                  <FileAudio className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                )}
                <span className="max-w-[260px] truncate sm:max-w-[360px]">
                  {sourceValue}
                </span>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-700 dark:text-violet-300 sm:self-auto">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-500 dark:bg-violet-400" />
            Step {Math.min(activeIdx + 1, STAGES.length)} of {STAGES.length}
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span>Overall Progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 transition-all duration-700 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Visual Step-by-Step Pipeline */}
        <div className="mt-7 space-y-3">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < activeIdx;
            const isActive = idx === activeIdx;

            return (
              <div
                key={stage.key}
                className={`relative flex items-center gap-4 rounded-2xl border p-3.5 transition-all duration-500 ${
                  isActive
                    ? "border-violet-500/40 bg-violet-500/[0.07] shadow-sm dark:border-violet-400/40 dark:bg-violet-500/10"
                    : isCompleted
                    ? "border-emerald-500/25 bg-emerald-500/[0.04] dark:border-emerald-400/20 dark:bg-emerald-500/[0.05]"
                    : "border-zinc-200/70 bg-zinc-50/60 opacity-55 dark:border-white/[0.05] dark:bg-white/[0.015]"
                }`}
              >
                {/* Step Node Icon */}
                <div
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-500 ${
                    isActive
                      ? "bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-500/25"
                      : isCompleted
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-zinc-200/70 text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-500"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4.5 w-4.5" />
                  ) : isActive ? (
                    <>
                      <span className="absolute inset-0 animate-pulse rounded-xl ring-2 ring-violet-400/60" />
                      <Icon className="h-4.5 w-4.5" />
                    </>
                  ) : (
                    <Icon className="h-4.5 w-4.5" />
                  )}
                </div>

                {/* Step Text */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-sm font-medium ${
                        isActive
                          ? "text-zinc-900 dark:text-white"
                          : isCompleted
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {stage.title}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium">
                      {isCompleted ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Done
                        </span>
                      ) : isActive ? (
                        <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-300">
                          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-violet-500" />
                          Running
                        </span>
                      ) : (
                        <span className="text-zinc-400 dark:text-zinc-600">
                          Queued
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {stage.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
