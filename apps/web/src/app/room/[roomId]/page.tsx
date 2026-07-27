"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useCollabRoom } from "@/lib/collab/useCollabRoom";
import Editor from "@monaco-editor/react";
import type * as monaco from "monaco-editor";
const { MonacoBinding } = await import("y-monaco");

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  const searchParams = useSearchParams();
  const roomId = params.roomId;

  const name = useMemo(() => {
    const n = searchParams.get("name")?.trim();
    return n && n.length > 0 ? n : "Anonymous";
  }, [searchParams]);

  const { status, participants, text, awareness } = useCollabRoom({ roomId, name });
  const [language, setLanguage] = useState<"javascript" | "python" | "java">("javascript");
  const bindingRef = useRef<InstanceType<typeof MonacoBinding> | null>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  const theme = "vs-dark";

  useEffect(() => {
    return () => {
      bindingRef.current?.destroy();
      bindingRef.current = null;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between border-b border-white/10 bg-black/20 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="text-sm font-semibold tracking-tight">DevCollab</div>
          <div className="hidden sm:block text-xs text-zinc-400">
            Room <span className="font-mono text-zinc-300">{roomId}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <div className="hidden md:block">
            You: <span className="text-zinc-200">{name}</span>
          </div>
          <div className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1">
            <span
              className={[
                "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                status === "connected"
                  ? "bg-emerald-400"
                  : status === "connecting"
                  ? "bg-amber-400"
                  : "bg-rose-400",
              ].join(" ")}
            />
            {status}
          </div>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(roomId);
            }}
            className="hidden sm:inline-flex rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-zinc-300 hover:bg-white/[0.06]"
          >
            Copy ID
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="hidden lg:flex w-72 flex-col border-r border-white/10 bg-black/20 p-4">
          <div className="text-xs font-medium text-zinc-300">Participants</div>
          <div className="mt-3 space-y-2 text-sm text-zinc-300">
            {participants.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                <div className="text-xs text-zinc-400">No presence yet…</div>
              </div>
            ) : (
              participants.map((p) => (
                <div
                  key={p.clientId}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.user.color }} />
                    <span className="text-sm">{p.user.name}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">{p.clientId}</span>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 text-xs text-zinc-500">
            Presence is powered by Yjs Awareness.
          </div>
        </aside>

        <main className="flex-1 min-h-0 p-4">
          <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <div className="text-xs text-zinc-400">Editor</div>
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as typeof language)}
                  className="rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs text-zinc-200 outline-none"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                </select>
                <div className="text-xs text-zinc-500">Yjs CRDT • {theme}</div>
              </div>
            </div>
            <div className="h-[calc(100%-37px)]">
              <Editor
                height="100%"
                defaultLanguage="javascript"
                language={language}
                theme={theme}
                options={{
                  fontSize: 13,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontLigatures: true,
                  wordWrap: "on",
                  smoothScrolling: true,
                  cursorSmoothCaretAnimation: "on",
                  padding: { top: 14, bottom: 14 },
                  renderLineHighlight: "line",
                }}
                onMount={(editor, monacoInstance) => {
                  editorRef.current = editor;
                  bindingRef.current?.destroy();
                  bindingRef.current = new MonacoBinding(
                    text,
                    editor.getModel()!,
                    new Set([editor]),
                    awareness
                  );

                  monacoInstance.editor.setTheme(theme);
                }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
