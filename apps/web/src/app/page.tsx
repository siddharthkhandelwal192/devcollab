import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <main className="w-full max-w-3xl">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Real-time collaboration
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight">
                DevCollab
              </h1>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                A fast, production-aware collaborative code editor powered by
                WebSockets and CRDTs.
              </p>
            </div>
            <div className="text-right text-xs text-zinc-400">
              <div className="font-mono">Next.js + Socket.io</div>
              <div className="font-mono">Yjs CRDT sync</div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/new"
              className="group rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:bg-white/[0.06]"
            >
              <div className="text-sm font-medium">Create a room</div>
              <div className="mt-1 text-xs text-zinc-400">
                Generate a room ID and invite teammates.
              </div>
              <div className="mt-4 text-xs text-sky-300 group-hover:text-sky-200">
                Continue →
              </div>
            </Link>
            <Link
              href="/join"
              className="group rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:bg-white/[0.06]"
            >
              <div className="text-sm font-medium">Join a room</div>
              <div className="mt-1 text-xs text-zinc-400">
                Paste an existing room ID to collaborate.
              </div>
              <div className="mt-4 text-xs text-sky-300 group-hover:text-sky-200">
                Continue →
              </div>
            </Link>
          </div>

          <div className="mt-8 text-xs text-zinc-500">
            Backend expected at{" "}
            <span className="font-mono text-zinc-400">
              http://localhost:4000
            </span>
            . You’ll be able to deploy web to Vercel and server to Render/Railway.
          </div>
        </div>
      </main>
    </div>
  );
}
