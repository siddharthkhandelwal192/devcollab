"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function normalizeRoomId(raw: string) {
  return raw.trim().replace(/\s+/g, "");
}

export default function JoinRoomPage() {
  const router = useRouter();
  const [roomId, setRoomId] = useState("");
  const [name, setName] = useState("");

  const canJoin = useMemo(() => normalizeRoomId(roomId).length >= 6, [roomId]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <main className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="text-xs text-zinc-400">DevCollab</div>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">Join a room</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Paste a room ID. Your edits will merge correctly across users via CRDT sync.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block">
            <div className="text-xs text-zinc-400">Display name (optional)</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Siddh"
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none ring-0 placeholder:text-zinc-600 focus:border-sky-500/50"
            />
          </label>

          <label className="block">
            <div className="text-xs text-zinc-400">Room ID</div>
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="e.g. aB3kP9xQ2Z"
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm font-mono outline-none placeholder:font-sans placeholder:text-zinc-600 focus:border-sky-500/50"
            />
          </label>

          <button
            disabled={!canJoin}
            onClick={() => {
              const normalized = normalizeRoomId(roomId);
              const query = name.trim() ? `?name=${encodeURIComponent(name.trim())}` : "";
              router.push(`/room/${normalized}${query}`);
            }}
            className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-medium text-black transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-sky-400"
          >
            Join room
          </button>
        </div>
      </main>
    </div>
  );
}

