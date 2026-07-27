# DevCollab

DevCollab is an early-stage, room-based collaborative code editor. A Next.js
client embeds Monaco, while an Express and Socket.IO server relays Yjs document
and awareness updates between participants.

The repository is a working prototype, not a production-hardened service. No
public deployment has been verified.

## The problem DevCollab solves

Pairing or teaching remotely often requires collaborators to share a code
document without overwriting one another's changes. DevCollab gives
participants a room ID, a shared Monaco editor, and a live participant list.
Yjs provides conflict-free merging when edits arrive concurrently.

## Key features

- Create a room through the server and join it by room ID.
- Edit a shared Yjs text document in Monaco.
- Synchronize document and awareness updates over Socket.IO WebSockets.
- Display active participants using Yjs awareness state.
- Reconnect Socket.IO clients and resynchronize Yjs state.
- Select JavaScript, Python, or Java syntax highlighting.
- Check server liveness through `GET /healthz`.

Language selection changes editor highlighting only. DevCollab does not
currently execute user-supplied code.

## Architecture

```text
Browser (Next.js, Monaco)
  ├─ Y.Doc + Yjs Awareness
  └─ custom Socket.IO Yjs provider
                  │
                  │ WebSocket
                  ▼
Express + Socket.IO server
  ├─ POST /api/rooms
  ├─ GET /healthz
  ├─ in-memory participant registry
  └─ in-memory Y.Doc and awareness state per room
```

The browser binds Monaco to the `monaco` Yjs text type. The custom provider
encodes Yjs sync and awareness protocol messages and sends them through
Socket.IO. The server keeps room state in the Node.js process and relays
updates. Its in-memory stores are configured with a 30-minute idle TTL, but
disconnect and cleanup behaviour needs automated coverage before it can be
relied upon operationally.

There is no authentication, authorization, database, Redis integration,
horizontal-scaling coordination, or code-execution service in the current
implementation. Restarting the server loses all room content.

## Repository structure

```text
devcollab/
├── apps/
│   ├── server/              # Express, Socket.IO, and server-side Yjs state
│   │   └── src/
│   │       ├── socket/      # room membership and Socket.IO handlers
│   │       └── yjs/         # Yjs protocol and in-memory document store
│   └── web/                 # Next.js App Router frontend
│       └── src/
│           ├── app/         # landing, create, join, and room routes
│           └── lib/collab/  # browser-side Yjs Socket.IO provider
├── DEPLOYMENT.md            # current deployment notes and limitations
├── package.json             # npm workspace scripts
└── package-lock.json        # npm dependency lockfile
```

This is an npm workspaces repository. Run installation and shared checks from
the repository root.

## Local installation

### Prerequisites

- Node.js 20 or newer
- npm (the lockfile uses npm lockfile version 3)

Docker and Redis are not required by the current implementation.

```bash
git clone https://github.com/siddharthkhandelwal192/devcollab.git
cd devcollab
npm ci
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
```

The checked-in examples contain local development defaults.

## Environment variables

### Server (`apps/server/.env`)

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Runtime mode: `development`, `test`, or `production` |
| `PORT` | No | `4000` | HTTP and Socket.IO listening port |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Exact browser origin allowed by HTTP and Socket.IO CORS |

### Web (`apps/web/.env.local`)

| Variable | Required | Local value | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SERVER_HTTP` | Yes | `http://localhost:4000` | Base URL used to create rooms |
| `NEXT_PUBLIC_SERVER_WS` | Yes | `http://localhost:4000` | Socket.IO server URL |

Variables prefixed with `NEXT_PUBLIC_` are included in browser bundles and
must never contain secrets. Do not commit real environment files.

## Running without Docker

Start the two workspaces in separate terminals:

```bash
npm run dev:server
```

```bash
npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000). Create a room, then open
the same room in a second browser tab to exercise collaboration.

On POSIX shells, `npm run dev` starts both development processes from one
terminal. The separate commands make each service's output and shutdown
behaviour clearer.

## Running with Docker

The repository does not currently include a `Dockerfile` or Compose
configuration. Docker is therefore not a supported local startup path, and it
is not needed for Redis or code execution because neither feature is
implemented. Container packaging is planned; see the [roadmap](#roadmap).

## Build and quality checks

Run from the repository root:

```bash
npm run lint
npm run typecheck
npm run build
```

`npm run check` runs those three commands in sequence. No automated test suite
or formatting checker is configured yet. Do not treat a successful build as a
substitute for collaboration, reconnect, and multi-tab testing.

## Testing

There are currently no unit, integration, or end-to-end test files and no
`npm test` script. Until tests are added, manually verify at least:

1. The landing page loads.
2. Creating a room redirects to `/room/<roomId>`.
3. A second tab can join the same room.
4. Edits and participant awareness appear in both tabs.
5. Refreshing a tab reconnects and resynchronizes the active room.
6. `GET http://localhost:4000/healthz` returns HTTP 200.

Contributions that change behaviour should add automated tests once the
relevant test harness exists, or document the manual verification performed.

## Security considerations

Room IDs act as unverified bearer identifiers: anyone who knows or guesses one
can join. The server has no authentication, authorization, rate limiting, or
durable audit log. Room names and binary collaboration messages are
user-controlled, while room state consumes server memory.

Do not expose the current server to untrusted traffic without additional
controls. Configure `CORS_ORIGIN` narrowly, put request and connection limits
at the edge, avoid storing secrets in collaborative documents, and review
[SECURITY.md](SECURITY.md) before deploying or adding code execution.

## Current project status

DevCollab is an early prototype with core multi-user editing and presence
implemented. It has no tagged releases, verified hosted demo, automated tests,
CI workflow, persistent storage, access control, Redis integration, or code
execution. Deployment work is planned and the current
[deployment guide](DEPLOYMENT.md) records the known limitations.

## Roadmap

- Add automated unit, protocol, integration, and browser tests plus CI.
- Validate room identifiers and user payloads; add rate and resource limits.
- Add authentication, room authorization, and invite/access controls.
- Add durable room persistence and an explicit data-retention policy.
- Support multiple server instances with a tested coordination layer.
- Add collaborative cursor and selection rendering.
- Add documented Docker images and a local Compose setup.
- Design and review a hardened sandbox before considering user-supplied code
  execution.

Roadmap items are intentions, not commitments or implemented features.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the
[Code of Conduct](CODE_OF_CONDUCT.md), and use the issue forms before opening a
pull request. Report vulnerabilities privately as described in
[SECURITY.md](SECURITY.md).

## Licence

DevCollab is licensed under the [MIT License](LICENSE).
