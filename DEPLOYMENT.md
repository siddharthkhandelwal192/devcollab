# DevCollab Deployment Guide

## Backend (Railway)
1. Push code to GitHub.
2. Create a new Railway project.
3. Set environment variables from `.env.production` in `apps/server`.
4. Build command: `npm run build:server`
5. Start command: `npm start:server`
6. Expose port 4000.

## Frontend (Vercel)
1. Import project from GitHub.
2. Set environment variables from `.env.production` in `apps/web`.
3. Build and deploy.

## Health Checks
- Backend: `/healthz` and `/readyz`
- Frontend: Home page loads

## Production Verification Checklist
- [ ] Multiple tabs sync in production
- [ ] Reconnect handling (refresh, disconnect, reconnect)
- [ ] Yjs sync stability (no echo/amplification)
- [ ] Stale room cleanup (no memory leaks)
- [ ] CORS blocks unauthorized origins
- [ ] Health checks respond 200 OK
- [ ] Clean logs (no debug in prod)

## Troubleshooting
- CORS errors: Check `CORS_ORIGIN`
- WebSocket issues: Check `NEXT_PUBLIC_SERVER_WS`
- Room cleanup: Check logs for cleanup events

## Rollback
- Vercel: Use dashboard
- Railway: Use dashboard
