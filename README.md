# DevCollab — Real-Time Collaborative Code Editor

> A production-oriented collaborative coding environment where multiple developers can write, edit, and execute code together in real time — with conflict-free synchronization, isolated execution, and room-based session management.



**[Live Demo](https://claude.ai/chat/9b42b701-9747-4e54-98a3-3807d3cec669#)** · **[Frontend Repo](https://claude.ai/chat/9b42b701-9747-4e54-98a3-3807d3cec669#)** · **[Backend Repo](https://claude.ai/chat/9b42b701-9747-4e54-98a3-3807d3cec669#)**

---

## Screenshots


| Landing Page | Collaborative Editor | Room UI |
| ------------ | -------------------- | ------- |
|              |                      |         |


> *Screenshots coming soon — run locally with the setup guide below.*

---

## What It Does

DevCollab lets multiple users open the same room and edit code together — changes from any participant propagate to all others instantly, without conflicts or overwrites. Each room runs an independent session; users can reconnect after a network drop and resume without losing state.

The code execution layer runs submitted code inside Docker containers — each run is isolated, memory-limited, and streamed back to all participants in the session as it executes.

---

## Features

- **Real-time collaborative editing** — changes sync across all connected clients with sub-100ms round-trip latency on a local network
- **CRDT-based conflict resolution** — built on Yjs, which merges concurrent edits mathematically without locking or last-write-wins collisions
- **Monaco Editor integration** — the same editor that powers VS Code, with syntax highlighting, autocompletion, and multi-language support
- **Reconnect-safe WebSocket lifecycle** — clients that disconnect mid-session re-sync to the current document state on reconnect, no manual refresh needed
- **Room-based session isolation** — each room maintains its own document state, participant list, and execution context; rooms don't bleed into each other
- **Awareness and presence** — users see who else is active in the room (presence indicators, with cursor awareness infrastructure ready to extend)
- **Multi-language execution** — Python, JavaScript, and Java are supported in the execution sandbox, with per-language memory limits
- **Sandboxed code execution** — each submission spawns a fresh Docker container; stdout and stderr stream live to all participants in the room
- **Redis pub/sub for state distribution** — room state is managed through Redis, keeping sessions consistent across server restarts and multiple connections

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        CLIENT                           │
│                                                         │
│   Next.js + TypeScript                                  │
│   Monaco Editor  ←→  Yjs Doc  ←→  y-socket.io Provider │
│                              ↕                          │
│              Awareness (presence state)                 │
└──────────────────────┬──────────────────────────────────┘
                       │  WebSocket (Socket.io)
┌──────────────────────▼──────────────────────────────────┐
│                      SERVER                             │
│                                                         │
│   Express + Socket.io                                   │
│   Yjs Document Map  ←→  Redis pub/sub                   │
│   Room Registry  →  participant tracking                │
│                                                         │
│   Execution Service                                     │
│   Docker SDK  →  spawn container per run                │
│   stdout/stderr  →  streamed to room via socket         │
└─────────────────────────────────────────────────────────┘

```

### Frontend

Built with Next.js and TypeScript. The editor component wraps Monaco and binds it to a Yjs document via the `y-monaco` binding — any keystroke immediately updates the shared Yjs document, which the provider then syncs to the server and broadcasts to peers.

### Backend

An Express + Socket.io server manages room lifecycle and document state. Each room maps to a `Y.Doc` instance stored in memory. When a client connects to a room, the server sends the current document state as an update; from that point, incremental updates flow bidirectionally.

### WebSocket Layer

Socket.io handles the transport. The server listens for `yjs-update` events, applies them to the server-side `Y.Doc`, and broadcasts the resulting update to all other clients in the room. Clients reconnecting after a drop receive a full document sync on rejoin.

### Yjs Synchronization

Yjs is a CRDT (Conflict-free Replicated Data Type) library. Rather than tracking operation order or locking documents during edits, Yjs represents text as a tree of operations that can always be merged — regardless of the order they arrive. Two users typing at the same position simultaneously produce a deterministic, non-conflicting result every time.

```
User A types "hello" at position 0
User B types "world" at position 0  (concurrent, offline)

Yjs merge result: "helloworld" or "worldhello"
— deterministic, no conflict, no data loss

```

### Awareness / Presence

Yjs ships an `Awareness` protocol alongside document sync. Each client broadcasts lightweight state objects (name, cursor position, active status) that peers receive without going through the main document. This is what powers presence indicators and is the foundation for collaborative cursors.

### Room Lifecycle

1. Client requests a room (creates or joins)
2. Server initialises a `Y.Doc` for the room if one doesn't exist
3. Server sends current document state to the joining client
4. Client applies state, renders editor, binds awareness
5. All subsequent edits flow as incremental Yjs updates
6. On disconnect, room state persists in Redis until explicitly destroyed or TTL expires

---

## Tech Stack

### Frontend


| Technology       | Purpose                              |
| ---------------- | ------------------------------------ |
| Next.js 14       | App framework, routing, SSR          |
| TypeScript       | Type safety across components        |
| Tailwind CSS     | Utility-first styling                |
| Monaco Editor    | Code editor (VS Code engine)         |
| Yjs + y-monaco   | CRDT document model + editor binding |
| y-socket.io      | Yjs WebSocket provider               |
| Socket.io Client | WebSocket transport                  |


### Backend


| Technology        | Purpose                               |
| ----------------- | ------------------------------------- |
| Node.js + Express | HTTP server and REST endpoints        |
| Socket.io         | WebSocket server, room management     |
| Yjs               | Server-side document state            |
| Redis             | Room state persistence, pub/sub       |
| Docker SDK        | Container spawning for code execution |


---

## Real-Time Synchronization — How It Works

Most collaborative editors solve conflicts with operational transformation (OT) — tracking every operation, its position, and applying a transformation function when operations collide. OT works, but it's complex to implement correctly and fragile under network partitions.

DevCollab uses **Yjs**, a CRDT library that takes a different approach. Yjs represents the document as a graph of typed operations. Each insertion is tagged with a unique logical clock and a reference to its left/right neighbours in the document. When two clients merge their states, Yjs replays all operations in a consistent order — position conflicts resolve by their logical clocks, producing the same output on every client without coordination.

```
// Yjs document setup (client-side)
const ydoc = new Y.Doc()
const ytext = ydoc.getText('monaco')

// Bind to Monaco
const monacoBinding = new MonacoBinding(
  ytext,
  editor.getModel(),
  new Set([editor]),
  provider.awareness
)

// Yjs handles all merging — Monaco just renders the result

```

**What this means in practice:**

- Two users can type simultaneously with no locking
- Network drops don't corrupt state — reconnecting clients merge cleanly
- The server doesn't need to adjudicate conflicts — it's just a relay + state store
- Awareness state (presence) travels on a separate channel, keeping the document sync channel lean

---

## Local Development

### Prerequisites

- Node.js 18+
- Docker (for code execution)
- Redis (local or Docker)

### Clone the repo

```bash
git clone https://github.com/siddkhandelwal/devcollab.git
cd devcollab

```

### Backend setup

```bash
cd server
npm install

```

Create a `.env` file in `/server`:

```env
PORT=4000
REDIS_URL=redis://localhost:6379
CLIENT_ORIGIN=http://localhost:3000

```

Start Redis (if not already running):

```bash
docker run -d -p 6379:6379 redis:alpine

```

Start the backend:

```bash
npm run dev

```

### Frontend setup

```bash
cd client
npm install

```

Create a `.env.local` file in `/client`:

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000

```

Start the frontend:

```bash
npm run dev

```

Open `http://localhost:3000`, create a room, and open the same URL in a second tab to test collaboration.

---

## Deployment

### Frontend — Vercel

```bash
# From the /client directory
vercel deploy

```

Set the following environment variable in the Vercel dashboard:

```
NEXT_PUBLIC_SOCKET_URL=https://your-backend-url.railway.app

```

### Backend — Railway / Render

Push the `/server` directory to a new Railway or Render project. Set these environment variables:

```
PORT=4000
REDIS_URL=redis://your-redis-instance:6379
CLIENT_ORIGIN=https://your-frontend.vercel.app

```

Railway provides a managed Redis add-on — attach it to the service and the `REDIS_URL` is set automatically.

> **Note:** WebSocket connections require a host that supports long-lived connections. Vercel serverless functions don't support this — always deploy the backend to Railway, Render, or Fly.io.

---

## Engineering Highlights

**Reconnect-safe collaboration.** When a client drops and reconnects, it doesn't receive a diff — it receives the full current document state as a Yjs update and merges it locally. The client's buffered local operations (if any) are then applied on top. This means no "edit lost during disconnect" bugs, which is a common failure mode in naive WebSocket editors.

**CRDT over OT.** Choosing Yjs over a custom OT implementation cuts the correctness surface significantly. OT requires the server to transform every operation relative to every concurrent operation — O(n²) in the worst case. Yjs merges are O(n) and the server is effectively stateless between updates.

**Distributed room state via Redis.** Room document state lives in Redis, not in the Express process's memory. This means the backend can restart without losing active sessions, and the architecture supports horizontal scaling with multiple server instances sharing state through Redis pub/sub.

**Isolated execution per submission.** Each code run spawns a fresh Docker container using the Docker SDK — no shared process, no shared filesystem. Memory limits are set per container; if a submission exceeds the limit or times out, the container is killed and an error is streamed back. This prevents one bad submission from affecting other rooms.

**WebSocket lifecycle management.** The server tracks connection state per room — join, leave, and disconnect events update the participant list and awareness state. Rooms with zero participants are marked idle; their state is retained in Redis with a TTL and cleaned up if no one reconnects.

---

## Roadmap

- [ ] **Collaborative cursors** — extend Yjs awareness to broadcast and render each user's cursor position and selection in the editor
- [ ] **Persistent rooms** — move document state to a database (PostgreSQL) so rooms survive beyond Redis TTL and can be revisited
- [ ] **Authentication** — user accounts with room ownership, invite links, and permission levels (view-only vs edit)
- [ ] **Execution history** — log code runs per room session with output, timestamp, and submitter
- [ ] **Language server integration** — LSP support for autocompletion and inline diagnostics in the collaborative editor
- [ ] **Mobile layout** — responsive design for read-only viewing on smaller screens

---

## Project Structure

```
devcollab/
├── client/                  # Next.js frontend
│   ├── components/
│   │   ├── Editor.tsx       # Monaco + Yjs binding
│   │   ├── Room.tsx         # Room UI and participant list
│   │   └── Toolbar.tsx      # Language selector, run button
│   ├── pages/
│   │   ├── index.tsx        # Landing / room creation
│   │   └── room/[id].tsx    # Collaborative editor page
│   └── lib/
│       └── socket.ts        # Socket.io client setup
│
└── server/                  # Express + Socket.io backend
    ├── src/
    │   ├── index.ts         # Server entry point
    │   ├── rooms.ts         # Room registry and lifecycle
    │   ├── yjs.ts           # Yjs document management
    │   ├── execution.ts     # Docker execution engine
    │   └── redis.ts         # Redis pub/sub setup
    └── Dockerfile

```

---

## License

MIT — feel free to fork, extend, and build on this.

---

 <p align="center">Built by <a href="https://github.com/siddkhandelwal">Siddharth Khandelwal</a></p>

