"use client";

import { Plus, Trash2, Youtube, FileAudio, Sparkles, X } from "lucide-react";
import type { MeetingListItem } from "@/lib/api";

interface SidebarProps {
  meetings: MeetingListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

function StatusDot({ status }: { status: MeetingListItem["status"] }) {
  if (status === "completed") {
    return <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />;
  }
  if (status === "failed") {
    return <span className="h-2 w-2 rounded-full bg-rose-400" />;
  }
  return <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />;
}

export function Sidebar({
  meetings,
  selectedId,
  onSelect,
  onNew,
  onDelete,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/[0.07] bg-[#0c0c0f]/95 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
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
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg shadow-violet-500/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-white">
                Synvidra AI
              </span>
              <span className="block text-[11px] text-zinc-500">
                Video & Audio Studio
              </span>
            </div>
          </button>

          <button
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-sm font-medium text-white transition hover:border-violet-400/40 hover:bg-white/[0.1]"
          >
            <Plus className="h-4 w-4 text-violet-400" />
            New Analysis
          </button>
        </div>

        {/* History list */}
        <div className="px-5 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Recent ({meetings.length})
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {meetings.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-zinc-600">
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
                      ? "bg-white/[0.08] text-white ring-1 ring-white/10"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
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
                      <Youtube className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    ) : (
                      <FileAudio className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    )}
                    <span className="truncate text-[13px] font-medium">{label}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(m.id);
                    }}
                    className="rounded-md p-1 text-zinc-600 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-400 group-hover:opacity-100"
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
      </aside>
    </>
  );
}
