"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewRoomPage() {
  const router = useRouter();

  useEffect(() => {
    const run = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_HTTP}/api/rooms`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
      });
      if (!res.ok) {
        router.replace("/");
        return;
      }
      const data = (await res.json()) as { roomId: string };
      router.replace(`/room/${data.roomId}`);
    };
    void run();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <div className="text-sm font-medium">Creating room…</div>
        <div className="mt-2 text-xs text-zinc-400">
          Generating a room ID and connecting.
        </div>
        <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-sky-400/50" />
        </div>
      </div>
    </div>
  );
}

