"use client";

import { useState, useRef } from "react";
import {
  Youtube,
  Upload,
  ArrowRight,
  Loader2,
  Languages,
  FileAudio,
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
      <div className="pointer-events-none absolute top-1/4 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative w-full max-w-xl">
        {/* Logo Emblem */}
        <div className="mb-5 flex justify-center">
          <img
            src="/logo.jpg"
            alt="Synvidra AI"
            className="h-14 w-14 rounded-2xl object-cover shadow-lg shadow-violet-500/15 ring-1 ring-black/10 dark:ring-white/15"
          />
        </div>

        {/* Hero Heading */}
        <h1 className="text-center text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          Turn any video or meeting into{" "}
          <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent dark:from-violet-400 dark:via-fuchsia-300 dark:to-cyan-400">
            structured clarity
          </span>
        </h1>
        <p className="mt-3 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Drop a YouTube link or upload a recording to extract summaries, action items,
          decisions, and chat with the transcript.
        </p>

        {/* Main Card */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl shadow-zinc-200/60 backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-2xl dark:shadow-black/40 sm:p-6"
        >
          {/* Mode Switcher */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1 dark:bg-black/40">
            <button
              type="button"
              onClick={() => {
                setMode("youtube");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${
                mode === "youtube"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-white/10 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Youtube className="h-4 w-4 text-rose-500 dark:text-rose-400" />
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
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-white/10 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Upload className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              Upload File
            </button>
          </div>

          {mode === "youtube" ? (
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                YouTube Video Link
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-black/50 dark:text-white dark:placeholder-zinc-600 dark:focus:border-violet-400/60"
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
                  ? "border-cyan-500 bg-cyan-500/10"
                  : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100/70 dark:border-white/15 dark:bg-black/30 dark:hover:border-white/30 dark:hover:bg-black/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <FileAudio className="mb-2.5 h-7 w-7 text-cyan-600 dark:text-cyan-400" />
              {file ? (
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB — Click to replace
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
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
            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 select-none dark:text-zinc-400">
              <input
                type="checkbox"
                checked={translate}
                onChange={(e) => setTranslate(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300 bg-white accent-violet-600 dark:border-white/20 dark:bg-black/50 dark:accent-violet-500"
              />
              <Languages className="h-3.5 w-3.5 text-zinc-500" />
              Translate to English
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 dark:from-violet-500 dark:to-cyan-500"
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
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
