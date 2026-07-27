# DevCollab web application

This workspace contains the Next.js App Router frontend for DevCollab. It
provides the landing, room creation, room join, and collaborative editor routes.
Monaco is bound to a Yjs document and synchronized through the custom
Socket.IO provider in `src/lib/collab`.

Run commands from the repository root unless you are intentionally targeting
only this workspace.

## Configuration

```bash
cp apps/web/.env.example apps/web/.env.local
```

The client requires:

- `NEXT_PUBLIC_SERVER_HTTP` for the room-creation HTTP request.
- `NEXT_PUBLIC_SERVER_WS` for Socket.IO collaboration.

These values are public browser configuration and must not contain secrets.

## Commands

```bash
npm run dev:web
npm run lint -w @devcollab/web
npm run typecheck -w @devcollab/web
npm run build -w @devcollab/web
npm run start -w @devcollab/web
```

The development server listens on [http://localhost:3000](http://localhost:3000)
by default and expects the DevCollab server to be available at the configured
URLs.

See the repository [README](../../README.md) and
[contribution guide](../../CONTRIBUTING.md) for full setup and project status.
