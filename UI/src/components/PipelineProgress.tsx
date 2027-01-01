"use client";

import {
  Download,
  AudioWaveform,
  FileText,
  ListChecks,
  Database,
  Check,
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
    label: "Audio",
    title: "Fetching & Preparing Audio",
    caption: "Robot is pulling the video & tuning audio channels...",
    icon: Download,
  },
  {
    key: "transcribe",
    label: "Transcribe",
    title: "Listening & Writing Voice",
    caption: "Robot is listening with Whisper and writing down every word...",
    icon: AudioWaveform,
  },
  {
    key: "summarize",
    label: "Summarize",
    title: "Distilling Summary & Title",
    caption: "Robot is reading the notes and crafting a crisp summary...",
    icon: FileText,
  },
  {
    key: "extract",
    label: "Insights",
    title: "Scanning Action Items & Decisions",
    caption: "Robot is highlighting tasks, decisions, and open questions...",
    icon: ListChecks,
  },
  {
    key: "rag",
    label: "Index",
    title: "Storing in AI Memory",
    caption: "Robot is loading transcript knowledge into ChromaDB...",
    icon: Database,
  },
] as const;

function getStepIndex(step: string | null): number {
  if (!step || step === "pending") return 0;
  if (step === "done") return STAGES.length;
  const idx = STAGES.findIndex((s) => s.key === step);
  return idx === -1 ? 0 : idx;
}

function RobotStageAnimation({ stepKey }: { stepKey: string }) {
  return (
    <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-b from-zinc-100/80 to-white dark:border-white/[0.07] dark:from-white/[0.04] dark:to-black/40">
      {/* Subtle grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(139,92,246,0.35) 1px, transparent 0)",
          backgroundSize: "20px 20px",
        }}
      />

      <svg
        viewBox="0 0 420 190"
        className="relative h-full w-full max-w-[440px]"
        aria-label="Animated AI Robot working"
      >
        <defs>
          <linearGradient id="botGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="screenGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        {/* LEFT SIDE: Video / Audio Source */}
        <g transform="translate(26, 48)">
          <rect
            x="0"
            y="10"
            width="86"
            height="60"
            rx="12"
            fill="#18181b"
            stroke="url(#botGrad)"
            strokeWidth="2"
          />
          {/* Play triangle */}
          <polygon points="36,30 36,50 54,40" fill="#22d3ee" />

          {/* Animated sound bars under/beside video */}
          {[0, 1, 2, 3, 4].map((bar) => (
            <rect
              key={bar}
              x={16 + bar * 12}
              y={78}
              width="6"
              height="16"
              rx="3"
              fill="url(#screenGlow)"
              style={{
                transformOrigin: `${19 + bar * 12}px 94px`,
                animation: `eqBounce ${0.55 + bar * 0.12}s ease-in-out infinite`,
                animationDelay: `${bar * 0.08}s`,
              }}
            />
          ))}
        </g>

        {/* FLYING AUDIO / DATA WAVES from Source to Robot */}
        {(stepKey === "audio" || stepKey === "transcribe") && (
          <g>
            {[0, 1, 2].map((p) => (
              <circle
                key={p}
                cx="116"
                cy="88"
                r="4"
                fill={p % 2 === 0 ? "#22d3ee" : "#a855f7"}
                style={{
                  animation: "packetFly 1.5s linear infinite",
                  animationDelay: `${p * 0.5}s`,
                }}
              />
            ))}
          </g>
        )}

        {/* CENTER: THE AI ROBOT */}
        <g
          transform="translate(168, 30)"
          style={{ animation: "robotBob 2.4s ease-in-out infinite" }}
        >
          {/* Antenna */}
          <line x1="42" y1="6" x2="42" y2="20" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="5" r="5" fill="#22d3ee">
            <animate attributeName="opacity" values="1;0.35;1" dur="1.2s" repeatCount="indefinite" />
          </circle>

          {/* Headphones band */}
          <path
            d="M 10 44 C 10 14, 74 14, 74 44"
            fill="none"
            stroke="#06b6d4"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Left & Right Earcups */}
          <rect x="4" y="36" width="11" height="24" rx="5" fill="#06b6d4" />
          <rect x="69" y="36" width="11" height="24" rx="5" fill="#8b5cf6" />

          {/* Robot Head */}
          <rect
            x="14"
            y="22"
            width="56"
            height="46"
            rx="14"
            fill="#18181b"
            stroke="url(#botGrad)"
            strokeWidth="2.5"
          />
          {/* Visor */}
          <rect x="21" y="32" width="42" height="22" rx="8" fill="#09090b" />

          {/* Glowing Eyes */}
          <circle cx="33" cy="43" r="4.5" fill="#22d3ee">
            <animate attributeName="ry" values="4.5;4.5;0.5;4.5" dur="3.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="51" cy="43" r="4.5" fill="#a855f7">
            <animate attributeName="ry" values="4.5;4.5;0.5;4.5" dur="3.2s" repeatCount="indefinite" />
          </circle>

          {/* Robot Torso */}
          <rect
            x="20"
            y="74"
            width="44"
            height="40"
            rx="12"
            fill="#18181b"
            stroke="url(#botGrad)"
            strokeWidth="2"
          />
          {/* Chest Core */}
          <circle cx="42" cy="94" r="7" fill="url(#screenGlow)" opacity="0.85">
            <animate attributeName="r" values="6;8;6" dur="1.4s" repeatCount="indefinite" />
          </circle>

          {/* Robotic Writing Arm (animates during transcribe / summarize / extract) */}
          <g
            style={
              stepKey === "transcribe" || stepKey === "summarize"
                ? { animation: "handWrite 1.1s ease-in-out infinite" }
                : undefined
            }
          >
            <path
              d="M 64 88 Q 86 92 98 84"
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Stylus Pen */}
            <line
              x1="98"
              y1="84"
              x2="112"
              y2="76"
              stroke="#22d3ee"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* RIGHT SIDE: Dynamic Output by Step */}
        {/* 1 & 2: Notepad being written by Robot */}
        {(stepKey === "audio" || stepKey === "transcribe") && (
          <g transform="translate(292, 42)">
            <rect
              x="0"
              y="0"
              width="96"
              height="104"
              rx="12"
              fill="#18181b"
              stroke="url(#botGrad)"
              strokeWidth="2"
            />
            <text x="14" y="22" fill="#a1a1aa" fontSize="9" fontWeight="600">
              TRANSCRIPT
            </text>
            {[0, 1, 2, 3, 4].map((line) => (
              <line
                key={line}
                x1="14"
                y1={36 + line * 13}
                x2={line % 2 === 0 ? "82" : "68"}
                y2={36 + line * 13}
                stroke={line === 4 ? "#22d3ee" : "#e4e4e7"}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="60"
                style={{
                  animation: `writeSweep 1.8s ease-in-out infinite`,
                  animationDelay: `${line * 0.25}s`,
                }}
              />
            ))}
          </g>
        )}

        {/* 3: Summarize Card */}
        {stepKey === "summarize" && (
          <g transform="translate(292, 42)" style={{ animation: "floatNode 2s ease-in-out infinite" }}>
            <rect
              x="0"
              y="0"
              width="98"
              height="104"
              rx="12"
              fill="#18181b"
              stroke="#8b5cf6"
              strokeWidth="2"
            />
            <text x="14" y="22" fill="#c4b5fd" fontSize="9" fontWeight="700">
              SUMMARY
            </text>
            {[0, 1, 2].map((b) => (
              <g key={b} transform={`translate(14, ${36 + b * 20})`}>
                <circle cx="3" cy="0" r="3" fill="#22d3ee" />
                <line
                  x1="12"
                  y1="0"
                  x2="70"
                  y2="0"
                  stroke="#e4e4e7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>
        )}

        {/* 4: Extract Insights with Laser Scanner */}
        {stepKey === "extract" && (
          <g transform="translate(292, 42)">
            <rect
              x="0"
              y="0"
              width="98"
              height="104"
              rx="12"
              fill="#18181b"
              stroke="#06b6d4"
              strokeWidth="2"
            />
            <text x="14" y="22" fill="#67e8f9" fontSize="9" fontWeight="700">
              INSIGHTS
            </text>
            <rect x="12" y="32" width="74" height="16" rx="5" fill="#10b981" fillOpacity="0.2" />
            <text x="20" y="43" fill="#34d399" fontSize="8.5" fontWeight="600">
              ✓ Action Items
            </text>
            <rect x="12" y="54" width="74" height="16" rx="5" fill="#f59e0b" fillOpacity="0.2" />
            <text x="20" y="65" fill="#fbbf24" fontSize="8.5" fontWeight="600">
              ★ Key Decisions
            </text>
            <rect x="12" y="76" width="74" height="16" rx="5" fill="#8b5cf6" fillOpacity="0.2" />
            <text x="20" y="87" fill="#c4b5fd" fontSize="8.5" fontWeight="600">
              ? Questions
            </text>
            {/* Laser Scan Beam */}
            <line
              x1="6"
              y1="32"
              x2="92"
              y2="32"
              stroke="#22d3ee"
              strokeWidth="2"
              style={{ animation: "scanSweep 1.6s ease-in-out infinite" }}
            />
          </g>
        )}

        {/* 5: RAG Knowledge Base Core */}
        {stepKey === "rag" && (
          <g transform="translate(292, 42)" style={{ animation: "floatNode 2.2s ease-in-out infinite" }}>
            <rect
              x="0"
              y="0"
              width="98"
              height="104"
              rx="12"
              fill="#18181b"
              stroke="#22d3ee"
              strokeWidth="2"
            />
            <text x="14" y="22" fill="#67e8f9" fontSize="9" fontWeight="700">
              RAG MEMORY
            </text>
            <ellipse cx="49" cy="44" rx="26" ry="9" fill="#8b5cf6" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1.5" />
            <ellipse cx="49" cy="62" rx="26" ry="9" fill="#06b6d4" fillOpacity="0.35" stroke="#22d3ee" strokeWidth="1.5" />
            <ellipse cx="49" cy="80" rx="26" ry="9" fill="#8b5cf6" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function PipelineProgress({
  sourceType,
  sourceValue,
  currentStep,
}: PipelineProgressProps) {
  const activeIdx = getStepIndex(currentStep);
  const currentStage = STAGES[Math.min(activeIdx, STAGES.length - 1)];
  const progressPct = Math.min(
    100,
    Math.round(((activeIdx + 0.5) / STAGES.length) * 100)
  );

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-8">
      <div className="pointer-events-none absolute top-1/3 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white/95 p-6 shadow-xl shadow-zinc-200/60 backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-2xl dark:shadow-black/50 sm:p-7">
        {/* Source Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            {sourceType === "youtube" ? (
              <Youtube className="h-4 w-4 text-rose-500 dark:text-rose-400" />
            ) : (
              <FileAudio className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            )}
            <span className="max-w-[260px] truncate font-medium text-zinc-700 dark:text-zinc-200 sm:max-w-[380px]">
              {sourceValue}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-500 dark:bg-violet-400" />
            Step {Math.min(activeIdx + 1, STAGES.length)} / {STAGES.length}
          </span>
        </div>

        {/* Live Animated Robot Stage */}
        <RobotStageAnimation stepKey={currentStage.key} />

        {/* Current Step Caption */}
        <div className="mt-4 text-center">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
            {currentStage.title}
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {currentStage.caption}
          </p>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 transition-all duration-700 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Compact Horizontal Stepper */}
        <div className="mt-5 grid grid-cols-5 gap-2">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < activeIdx;
            const isActive = idx === activeIdx;

            return (
              <div
                key={stage.key}
                className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all duration-300 ${
                  isActive
                    ? "border-violet-500/40 bg-violet-500/10 text-zinc-900 dark:border-violet-400/40 dark:text-white"
                    : isCompleted
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-zinc-200/70 bg-zinc-50/50 text-zinc-400 opacity-60 dark:border-white/[0.05] dark:bg-white/[0.015] dark:text-zinc-500"
                }`}
              >
                <div className="mb-1 flex h-6 w-6 items-center justify-center rounded-lg">
                  {isCompleted ? (
                    <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "animate-pulse text-violet-600 dark:text-violet-400" : ""
                      }`}
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium">{stage.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
