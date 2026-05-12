import "dotenv/config";
import http from "node:http";
import cors from "cors";
import express from "express";
import { nanoid } from "nanoid";
import { Server } from "socket.io";
import { loadEnv } from "./env.js";
import type { ClientToServerEvents, ServerToClientEvents } from "./socket/types.js";
import { InMemoryRoomStore } from "./socket/roomStore.js";
import { registerSocketHandlers } from "./socket/register.js";
import { YRoomStore } from "./yjs/YRoomStore.js";

const env = loadEnv();

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true
  })
);

app.get("/healthz", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.post("/api/rooms", (_req, res) => {
  const roomId = nanoid(10);
  res.status(201).json({ roomId });
});

const server = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: env.CORS_ORIGIN, credentials: true },
  pingInterval: 20_000,
  pingTimeout: 20_000
});

const store = new InMemoryRoomStore({ ttlMs: 1000 * 60 * 30 });
const yRooms = new YRoomStore({ ttlMs: 1000 * 60 * 30 });
registerSocketHandlers(io, { store, yRooms });

setInterval(() => {
  store.sweep();
  yRooms.sweep();
}, 30_000).unref();

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[server] listening on :${env.PORT}`);
});

