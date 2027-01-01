"use client";

import { Plus, Trash2, Youtube, FileAudio, X, Sun, Moon } from "lucide-react";
import type { MeetingListItem } from "@/lib/api";

export type ThemeMode = "dark" | "light";

interface SidebarProps {
  meetings: MeetingListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

function StatusDot({ status }: { status: MeetingListItem["status"] }) {
  if (status === "completed") {
    return (
      <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] dark:bg-emerald-400" />
    );
  }
  if (status === "failed") {
    return <span className="h-2 w-2 rounded-full bg-rose-500 dark:bg-rose-400" />;
  }
  return (
    <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] dark:bg-amber-400" />
  );
}

export function Sidebar({
  meetings,
  selectedId,
  onSelect,
  onNew,
  onDelete,
  isOpen,
  onClose,
  theme,
  onThemeChange,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 shrink-0 flex-col border-r border-zinc-200 bg-white/95 backdrop-blur-xl transition-transform duration-200 dark:border-white/[0.07] dark:bg-[#0c0c0f]/95 lg:sticky lg:top-0 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5">
          <button
            onClick={() => {
              onNew();
              onClose();
            }}
            className="flex items-center gap-3 text-left"
          >
            <img
              src="/logo.jpg"
              alt="Synvidra AI Logo"
              className="h-9 w-9 rounded-xl object-cover ring-1 ring-black/10 shadow-sm dark:ring-white/15"
            />
            <div>
              <span className="block text-sm font-semibold tracking-tight text-zinc-900 dark:text-white">
                Synvidra AI
              </span>
              <span className="block text-[11px] text-zinc-500">
                Video & Audio Studio
              </span>
            </div>
          </button>

          <button
            onClick={onClose}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* New Analysis CTA */}
        <div className="px-4 pb-4">
          <button
            onClick={() => {
              onNew();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-900 px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:border-white/10 dark:bg-white/[0.06] dark:hover:border-violet-400/40 dark:hover:bg-white/[0.1]"
          >
            <Plus className="h-4 w-4 text-violet-400" />
            New Analysis
          </button>
        </div>

        {/* History list */}
        <div className="px-5 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Recent ({meetings.length})
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {meetings.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-zinc-400 dark:text-zinc-600">
              No analyses yet. Paste a YouTube link or upload audio to begin.
            </div>
          ) : (
            meetings.map((m) => {
              const active = m.id === selectedId;
              const label = m.title || m.source_value;
              return (
                <div
                  key={m.id}
                  className={`group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-zinc-100 text-zinc-900 ring-1 ring-zinc-200 dark:bg-white/[0.08] dark:text-white dark:ring-white/10"
                      : "text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200"
                  }`}
                >
                  <button
                    onClick={() => {
                      onSelect(m.id);
                      onClose();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <StatusDot status={m.status} />
                    {m.source_type === "youtube" ? (
                      <Youtube className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                    ) : (
                      <FileAudio className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                    )}
                    <span className="truncate text-[13px] font-medium">{label}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(m.id);
                    }}
                    className="rounded-md p-1 text-zinc-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100 dark:text-zinc-600 dark:hover:text-rose-400"
                    aria-label="Delete meeting"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Theme Selector (Black / White) */}
        <div className="border-t border-zinc-200 p-4 dark:border-white/[0.07]">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-black/40">
            <button
              type="button"
              onClick={() => onThemeChange("dark")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                theme === "dark"
                  ? "bg-zinc-900 text-white shadow-sm dark:bg-white/10"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Black
            </button>
            <button
              type="button"
              onClick={() => onThemeChange("light")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                theme === "light"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              White
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
