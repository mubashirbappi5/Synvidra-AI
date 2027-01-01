"use client";

import { useState, useRef } from "react";
import {
  Youtube,
  Upload,
  ArrowRight,
  Loader2,
  Languages,
  FileAudio,
  Sparkles,
} from "lucide-react";

interface NewAnalysisProps {
  onSubmitUrl: (url: string, translate: boolean) => Promise<void>;
  onSubmitFile: (file: File, translate: boolean) => Promise<void>;
}

export function NewAnalysis({ onSubmitUrl, onSubmitFile }: NewAnalysisProps) {
  const [mode, setMode] = useState<"youtube" | "file">("youtube");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [translate, setTranslate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "youtube") {
        if (!url.trim()) {
          throw new Error("Please enter a valid YouTube URL.");
        }
        await onSubmitUrl(url.trim(), translate);
      } else {
        if (!file) {
          throw new Error("Please select an audio or video file.");
        }
        await onSubmitFile(file, translate);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-12">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute top-1/4 h-72 w-72 rounded-full bg-violet-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative w-full max-w-xl">
        {/* Badge */}
        <div className="mb-5 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            Whisper + Qwen + RAG
          </span>
        </div>

        {/* Hero Heading */}
        <h1 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Turn any video or meeting into{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
            structured clarity
          </span>
        </h1>
        <p className="mt-3 text-center text-sm text-zinc-400">
          Drop a YouTube link or upload a recording to extract summaries, action items,
          decisions, and chat with the transcript.
        </p>

        {/* Main Card */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6"
        >
          {/* Mode Switcher */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-black/40 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("youtube");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${
                mode === "youtube"
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Youtube className="h-4 w-4 text-rose-400" />
              YouTube URL
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("file");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${
                mode === "file"
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Upload className="h-4 w-4 text-cyan-400" />
              Upload File
            </button>
          </div>

          {mode === "youtube" ? (
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-400">
                YouTube Video Link
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) setFile(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition ${
                dragging
                  ? "border-cyan-400/60 bg-cyan-500/10"
                  : "border-white/15 bg-black/30 hover:border-white/30 hover:bg-black/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <FileAudio className="mb-2.5 h-7 w-7 text-cyan-400" />
              {file ? (
                <div>
                  <p className="text-sm font-medium text-white">{file.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB — Click to replace
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Drop audio or video file here
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    MP3, WAV, MP4, M4A, WEBM supported
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Options + Submit */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400 select-none">
              <input
                type="checkbox"
                checked={translate}
                onChange={(e) => setTranslate(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-white/20 bg-black/50 accent-violet-500"
              />
              <Languages className="h-3.5 w-3.5 text-zinc-500" />
              Translate to English
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  Analyze
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
