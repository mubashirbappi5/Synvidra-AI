"use client";

import { useState } from "react";
import {
  FileText,
  CheckSquare,
  KeyRound,
  HelpCircle,
  MessageSquare,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Send,
  Youtube,
  FileAudio,
  Sparkles,
} from "lucide-react";
import type { MeetingDetail } from "@/lib/api";
import { askQuestion } from "@/lib/api";

interface MeetingViewProps {
  meeting: MeetingDetail;
}

interface ChatItem {
  role: "user" | "assistant";
  content: string;
}

type Tab = "overview" | "transcript" | "chat";

function InsightCard({
  icon: Icon,
  title,
  accent,
  content,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  accent: string;
  content: string | null;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300 dark:border-white/[0.07] dark:bg-white/[0.02] dark:shadow-none dark:hover:border-white/[0.12]">
      <div className="mb-3 flex items-center gap-2">
        <div className={`rounded-lg p-1.5 ${accent}`}>
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</h3>
      </div>
      <div className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        {content?.trim() || "No information extracted."}
      </div>
    </div>
  );
}

export function MeetingView({ meeting }: MeetingViewProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [query, setQuery] = useState("");
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const handleCopy = async () => {
    if (!meeting.transcript) return;
    await navigator.clipboard.writeText(meeting.transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || asking) return;

    setChatError(null);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuery("");
    setAsking(true);

    try {
      const res = await askQuestion(meeting.id, trimmed);
      setMessages((prev) => [...prev, { role: "assistant", content: res.answer }]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "Failed to get answer.");
    } finally {
      setAsking(false);
    }
  };

  if (meeting.status === "pending" || meeting.status === "processing") {
    return (
      <div className="flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center px-6 text-center">
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600 dark:text-violet-400" />
        </div>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
          Analyzing your {meeting.source_type === "youtube" ? "video" : "recording"}...
        </h2>
        <p className="mt-2 max-w-md truncate text-xs text-zinc-500 dark:text-zinc-400">
          {meeting.source_value}
        </p>
        <p className="mt-4 text-xs text-zinc-500">
          Transcribing audio, generating summary, extracting insights, and indexing for Q&A.
          This page updates automatically.
        </p>
      </div>
    );
  }

  if (meeting.status === "failed") {
    return (
      <div className="mx-auto mt-16 max-w-xl rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6">
        <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-300">
          <AlertCircle className="h-5 w-5" />
          <h2 className="text-base font-semibold">Analysis Failed</h2>
        </div>
        <p className="mt-3 font-mono text-xs text-rose-700 dark:text-rose-200/80">
          {meeting.error_message || "An unexpected error occurred during processing."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-zinc-200 pb-6 dark:border-white/[0.07] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 dark:border-white/10 dark:bg-white/[0.04]">
              {meeting.source_type === "youtube" ? (
                <Youtube className="h-3 w-3 text-rose-500 dark:text-rose-400" />
              ) : (
                <FileAudio className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
              )}
              {meeting.source_type === "youtube" ? "YouTube" : "Upload"}
            </span>
            <span>•</span>
            <span>{new Date(meeting.created_at).toLocaleString()}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            {meeting.title || "Untitled Analysis"}
          </h1>
        </div>

        {/* Tabs */}
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-white/10 dark:bg-white/[0.03]">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "transcript", label: "Transcript" },
              { id: "chat", label: "Ask AI" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                tab === t.id
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-white/10 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <InsightCard
              icon={FileText}
              title="Summary"
              accent="bg-violet-500/15 text-violet-600 dark:text-violet-300"
              content={meeting.summary}
            />
          </div>
          <InsightCard
            icon={CheckSquare}
            title="Action Items"
            accent="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
            content={meeting.action_items}
          />
          <InsightCard
            icon={KeyRound}
            title="Key Decisions"
            accent="bg-amber-500/15 text-amber-600 dark:text-amber-300"
            content={meeting.decisions}
          />
          <div className="md:col-span-2">
            <InsightCard
              icon={HelpCircle}
              title="Open Questions"
              accent="bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
              content={meeting.questions}
            />
          </div>
        </div>
      )}

      {tab === "transcript" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-white/[0.02] dark:shadow-none">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Full Transcript
            </span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            {meeting.transcript || "No transcript available."}
          </p>
        </div>
      )}

      {tab === "chat" && (
        <div className="flex h-[62vh] flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/[0.08] dark:bg-white/[0.02] dark:shadow-none">
          <div className="flex items-center gap-2 border-b border-zinc-200 px-5 py-3.5 dark:border-white/[0.07]">
            <MessageSquare className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Ask questions grounded in this transcript (RAG)
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Sparkles className="mb-3 h-6 w-6 text-violet-500/70 dark:text-violet-400/70" />
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Ask anything about what was discussed.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {[
                    "What are the main takeaways?",
                    "What action items were mentioned?",
                    "Summarize the key solutions",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuery(suggestion)}
                      className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-700 transition hover:border-violet-400 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-violet-400/40 dark:hover:text-white"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-violet-600 text-white"
                        : "border border-zinc-200 bg-zinc-100 text-zinc-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}

            {asking && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-100 px-4 py-2.5 text-xs text-zinc-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-600 dark:text-violet-400" />
                  Thinking...
                </div>
              </div>
            )}

            {chatError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300">
                {chatError}
              </div>
            )}
          </div>

          <form
            onSubmit={handleAsk}
            className="flex items-center gap-2 border-t border-zinc-200 p-3 dark:border-white/[0.07]"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question about this transcript..."
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-black/50 dark:text-white dark:placeholder-zinc-500 dark:focus:border-violet-400/60"
            />
            <button
              type="submit"
              disabled={asking || !query.trim()}
              className="inline-flex items-center justify-center rounded-xl bg-violet-600 p-2.5 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
