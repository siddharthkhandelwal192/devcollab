# Deployment

No public DevCollab deployment has been verified. These notes describe the
current build and runtime requirements; they are not a production-readiness
claim.

## Current limitations

- The repository has no Dockerfile, Compose file, or infrastructure
  configuration.
- Room documents and participant state live only in the server process.
- Restarting or horizontally scaling the server does not preserve or
  coordinate rooms.
- Authentication, authorization, rate limiting, readiness checks, automated
  tests, and CI/CD are not implemented.
- Redis and user-supplied code execution are not implemented.

Review [SECURITY.md](SECURITY.md) before exposing the service to untrusted
traffic.

## Build

Install the locked dependencies and build both workspaces from the repository
root:

```bash
npm ci
npm run build
```

The server output is written to `apps/server/dist`. Next.js writes the web
output to `apps/web/.next`. Both directories are generated and must not be
committed.

## Runtime configuration

Set these server variables:

```env
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://your-web-origin.example
```

Set these variables for the web build:

```env
NEXT_PUBLIC_SERVER_HTTP=https://your-server-origin.example
NEXT_PUBLIC_SERVER_WS=https://your-server-origin.example
```

`CORS_ORIGIN` must exactly match the browser application's origin. Public web
variables are visible to every browser and must not contain secrets.

## Start commands

Run the compiled server:

```bash
npm run start -w @devcollab/server
```

Run the built Next.js application:

```bash
npm run start -w @devcollab/web
```

The platform must support long-lived WebSocket connections for the server.
Place TLS and appropriate connection, request, and rate limits in front of both
services.

## Verification

After deployment:

1. Confirm `GET /healthz` on the server returns HTTP 200.
2. Confirm the web landing page loads.
3. Create a room and join it from a second browser session.
4. Verify edits and participant awareness synchronize.
5. Refresh one session and verify it reconnects.
6. Confirm an origin other than `CORS_ORIGIN` is rejected.
7. Confirm logs do not expose room contents or secrets.

There is no `/readyz` endpoint. The current health endpoint checks process
liveness only.
