import type { RoomId } from "./types.js";

type User = { clientId: string; name: string };

type RoomState = {
  roomId: RoomId;
  users: Map<string, User>;
  updatedAt: number;
};

export class InMemoryRoomStore {
  private rooms = new Map<RoomId, RoomState>();
  private ttlMs: number;

  constructor(opts: { ttlMs: number }) {
    this.ttlMs = opts.ttlMs;
  }

  getOrCreate(roomId: RoomId): RoomState {
    const existing = this.rooms.get(roomId);
    if (existing) return existing;
    const created: RoomState = {
      roomId,
      users: new Map(),
      updatedAt: Date.now()
    };
    this.rooms.set(roomId, created);
    return created;
  }

  join(roomId: RoomId, user: User) {
    const room = this.getOrCreate(roomId);
    room.users.set(user.clientId, user);
    room.updatedAt = Date.now();
    return room;
  }

  leave(roomId: RoomId, clientId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    room.users.delete(clientId);
    room.updatedAt = Date.now();
    if (room.users.size === 0) {
      // keep it around for a while (reconnect), cleaned up by sweep
    }
  }

  get(roomId: RoomId) {
    return this.rooms.get(roomId);
  }

  sweep() {
    const now = Date.now();
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.users.size === 0 && now - room.updatedAt > this.ttlMs) {
        this.rooms.delete(roomId);
      }
    }
  }
}

