import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "./types.js";
import { InMemoryRoomStore } from "./roomStore.js";
import { YRoomStore } from "../yjs/YRoomStore.js";
import { applyAndReply, encodeAwarenessUpdate, encodeAwarenessUpdateRaw, encodeSyncStep1, MESSAGE_SYNC } from "../yjs/protocol.js";
import * as awarenessProtocol from "y-protocols/awareness.js";
import { readAwarenessClientIds } from "../yjs/awarenessUpdate.js";

export function registerSocketHandlers(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  deps: { store: InMemoryRoomStore; yRooms: YRoomStore }
) {
  const awarenessBySocket = new Map<string, Map<string, Set<number>>>();

  io.on("connection", (socket) => {
    socket.on("room:join", ({ roomId, user }) => {
      socket.join(roomId);
      const room = deps.store.join(roomId, { clientId: socket.id, name: user.name });

      socket.emit("room:joined", { roomId, clientId: socket.id });

      io.to(roomId).emit("room:users", {
        roomId,
        users: Array.from(room.users.values()).map((u) => ({ clientId: u.clientId, name: u.name }))
      });

      // CRDT: ensure a Yjs room exists and send sync step1 + awareness snapshot.
      const yRoom = deps.yRooms.connect(roomId, socket.id);
      socket.emit("yjs:message", { roomId, message: encodeSyncStep1(yRoom.doc).buffer });
      const awarenessClients = Array.from(yRoom.awareness.getStates().keys());
      if (awarenessClients.length > 0) {
        socket.emit("yjs:message", {
          roomId,
          message: encodeAwarenessUpdate(yRoom.awareness, awarenessClients).buffer
        });
      }
    });

    socket.on("yjs:message", ({ roomId, message }) => {
      const yRoom = deps.yRooms.connect(roomId, socket.id);
      deps.yRooms.touch(roomId);
      const reply = applyAndReply(yRoom.doc, yRoom.awareness, new Uint8Array(message), {
        onAwarenessUpdate: (update) => {
          const ids = readAwarenessClientIds(update);
          let byRoom = awarenessBySocket.get(socket.id);
          if (!byRoom) {
            byRoom = new Map();
            awarenessBySocket.set(socket.id, byRoom);
          }
          let set = byRoom.get(roomId);
          if (!set) {
            set = new Set<number>();
            byRoom.set(roomId, set);
          }
          for (const id of ids) set.add(id);

          // broadcast awareness updates (binary) to others
          socket.to(roomId).emit("yjs:message", {
            roomId,
            message: encodeAwarenessUpdateRaw(update).buffer
          });
        }
      });

      if (reply.reply) {
        socket.emit("yjs:message", { roomId, message: reply.reply.buffer });
      }

      // If this was a sync update, broadcast the same message to others (it contains the update)
      // y-protocols already wrote appropriate sync response above; we still need to fan-out
      // the original sync message (server as relay) for other peers to apply fast.
      if (reply.type === MESSAGE_SYNC) {
        socket.to(roomId).emit("yjs:message", { roomId, message });
      }
    });

    socket.on("disconnect", () => {
      const byRoom = awarenessBySocket.get(socket.id);
      for (const roomId of socket.rooms) {
        if (roomId === socket.id) continue;
        deps.store.leave(roomId, socket.id);
        deps.yRooms.disconnect(roomId, socket.id);

        // remove presence for any awareness clientIDs that were bound to this socket in this room
        const ids = byRoom?.get(roomId);
        if (ids && ids.size > 0) {
          const yRoom = deps.yRooms.getOrCreate(roomId);
          awarenessProtocol.removeAwarenessStates(yRoom.awareness, Array.from(ids), null);
          const update = awarenessProtocol.encodeAwarenessUpdate(yRoom.awareness, Array.from(ids));
          io.to(roomId).emit("yjs:message", { roomId, message: encodeAwarenessUpdateRaw(update).buffer });
        }

        const room = deps.store.get(roomId);
        io.to(roomId).emit("room:users", {
          roomId,
          users: room ? Array.from(room.users.values()).map((u) => ({ clientId: u.clientId, name: u.name })) : []
        });
      }
      awarenessBySocket.delete(socket.id);
    });
  });
}

