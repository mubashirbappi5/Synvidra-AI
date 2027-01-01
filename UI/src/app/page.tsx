"use client";

import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import {
  analyzeFile,
  analyzeUrl,
  deleteMeeting,
  getMeeting,
  listMeetings,
  type MeetingDetail,
  type MeetingListItem,
} from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { NewAnalysis } from "@/components/NewAnalysis";
import { MeetingView } from "@/components/MeetingView";

export default function HomePage() {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeMeeting, setActiveMeeting] = useState<MeetingDetail | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const refreshList = useCallback(async () => {
    try {
      const items = await listMeetings();
      setMeetings(items);
    } catch {
      // Backend might still be starting up
    }
  }, []);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  // Fetch selected meeting details & poll while pending/processing
  useEffect(() => {
    if (!selectedId) {
      setActiveMeeting(null);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const load = async () => {
      try {
        const detail = await getMeeting(selectedId);
        if (cancelled) return;
        setActiveMeeting(detail);

        if (detail.status === "pending" || detail.status === "processing") {
          timer = setTimeout(load, 2500);
        } else {
          refreshList();
        }
      } catch {
        // ignore transient errors while polling
      }
    };

    load();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [selectedId, refreshList]);

  const handleSubmitUrl = async (url: string, translate: boolean) => {
    const res = await analyzeUrl(url, translate);
    await refreshList();
    setSelectedId(res.meeting_id);
  };

  const handleSubmitFile = async (file: File, translate: boolean) => {
    const res = await analyzeFile(file, translate);
    await refreshList();
    setSelectedId(res.meeting_id);
  };

  const handleDelete = async (id: string) => {
    await deleteMeeting(id);
    if (selectedId === id) {
      setSelectedId(null);
      setActiveMeeting(null);
    }
    await refreshList();
  };

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar
        meetings={meetings}
        selectedId={selectedId}
        onSelect={(id) => setSelectedId(id)}
        onNew={() => {
          setSelectedId(null);
          setActiveMeeting(null);
        }}
        onDelete={handleDelete}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 overflow-y-auto">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-zinc-300"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-white">Synvidra AI</span>
          <div className="w-8" />
        </div>

        {activeMeeting ? (
          <MeetingView key={activeMeeting.id} meeting={activeMeeting} />
        ) : (
          <NewAnalysis
            onSubmitUrl={handleSubmitUrl}
            onSubmitFile={handleSubmitFile}
          />
        )}
      </main>
    </div>
  );
}
