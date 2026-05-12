import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness.js";

export type RoomId = string;

type YRoom = {
  roomId: RoomId;
  doc: Y.Doc;
  awareness: Awareness;
  connections: Set<string>;
  updatedAt: number;
};

export class YRoomStore {
  private rooms = new Map<RoomId, YRoom>();
  private ttlMs: number;

  constructor(opts: { ttlMs: number }) {
    this.ttlMs = opts.ttlMs;
  }

  getOrCreate(roomId: RoomId): YRoom {
    const existing = this.rooms.get(roomId);
    if (existing) return existing;

    const doc = new Y.Doc();
    const awareness = new Awareness(doc);

    // default content
    const text = doc.getText("monaco");
    if (text.length === 0) {
      text.insert(0, "// Welcome to DevCollab\n\n");
    }

    const room: YRoom = {
      roomId,
      doc,
      awareness,
      connections: new Set(),
      updatedAt: Date.now()
    };
    this.rooms.set(roomId, room);
    return room;
  }

  connect(roomId: RoomId, clientId: string) {
    const room = this.getOrCreate(roomId);
    room.connections.add(clientId);
    room.updatedAt = Date.now();
    return room;
  }

  disconnect(roomId: RoomId, clientId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    room.connections.delete(clientId);
    room.updatedAt = Date.now();
  }

  touch(roomId: RoomId) {
    const room = this.rooms.get(roomId);
    if (room) room.updatedAt = Date.now();
  }

  sweep() {
    const now = Date.now();
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.connections.size === 0 && now - room.updatedAt > this.ttlMs) {
        try {
          room.awareness.destroy();
        } catch {
          // ignore
        }
        try {
          room.doc.destroy();
        } catch {
          // ignore
        }
        this.rooms.delete(roomId);
      }
    }
  }
}

