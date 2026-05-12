import { io, type Socket } from "socket.io-client";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness.js";
import * as syncProtocol from "y-protocols/sync.js";
import * as awarenessProtocol from "y-protocols/awareness.js";
import * as encoding from "lib0/encoding.js";
import * as decoding from "lib0/decoding.js";
import { MESSAGE_AWARENESS, MESSAGE_SYNC } from "./constants";

type ProviderStatus = "connecting" | "connected" | "disconnected";

export class SocketIoYjsProvider {
  readonly roomId: string;
  readonly name: string;
  readonly doc: Y.Doc;
  readonly awareness: Awareness;

  private socket: Socket | null = null;
  private status: ProviderStatus = "disconnected";
  private statusListeners = new Set<(s: ProviderStatus) => void>();
  private readonly origin: object = {};

  constructor(opts: { serverWsUrl: string; roomId: string; name: string; doc?: Y.Doc; awareness?: Awareness }) {
    this.roomId = opts.roomId;
    this.name = opts.name;
    this.doc = opts.doc ?? new Y.Doc();
    this.awareness = opts.awareness ?? new Awareness(this.doc);

    this.socket = io(opts.serverWsUrl, {
      transports: ["websocket"],
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelayMax: 2000
    });

    this.socket.on("connect", () => {
      this.setStatus("connected");
      // request initial sync; server replies with sync step1 immediately on room join too,
      // but we join here to make provider self-contained.
      this.socket?.emit("room:join", { roomId: this.roomId, user: { name: this.name } });
      this.sendSyncStep1();
      this.broadcastAwareness();
    });

    this.socket.on("disconnect", () => {
      this.setStatus("disconnected");
    });

    this.socket.on("yjs:message", ({ roomId, message }: { roomId: string; message: ArrayBuffer }) => {
      if (roomId !== this.roomId) return;
      this.onMessage(new Uint8Array(message));
    });

    this.doc.on("update", (update: Uint8Array, origin: unknown) => {
      // Prevent echo/amplification: don’t re-send updates that we applied from the network.
      if (origin === this.origin) return;
      this.sendSyncUpdate(update);
    });

    this.awareness.on("update", ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }) => {
      const changed = added.concat(updated, removed);
      if (changed.length === 0) return;
      const update = awarenessProtocol.encodeAwarenessUpdate(this.awareness, changed);
      this.sendAwarenessUpdate(update);
    });
  }

  onStatus(listener: (s: ProviderStatus) => void) {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => this.statusListeners.delete(listener);
  }

  connect() {
    if (!this.socket) return;
    this.setStatus("connecting");
    this.socket.connect();
  }

  disconnect() {
    // best-effort presence cleanup
    try {
      this.awareness.setLocalState(null);
    } catch {
      // ignore
    }
    this.socket?.disconnect();
    this.setStatus("disconnected");
  }

  destroy() {
    this.disconnect();
    this.socket?.removeAllListeners();
    this.socket = null;
    this.statusListeners.clear();
    this.awareness.destroy();
    this.doc.destroy();
  }

  private setStatus(s: ProviderStatus) {
    this.status = s;
    for (const l of this.statusListeners) l(s);
  }

  private send(message: Uint8Array) {
    if (!this.socket?.connected) return;
    this.socket.emit("yjs:message", { roomId: this.roomId, message: message.buffer });
  }

  private sendSyncStep1() {
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MESSAGE_SYNC);
    syncProtocol.writeSyncStep1(enc, this.doc);
    this.send(encoding.toUint8Array(enc));
  }

  private sendSyncUpdate(update: Uint8Array) {
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MESSAGE_SYNC);
    syncProtocol.writeUpdate(enc, update);
    this.send(encoding.toUint8Array(enc));
  }

  private sendAwarenessUpdate(update: Uint8Array) {
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, MESSAGE_AWARENESS);
    encoding.writeVarUint8Array(enc, update);
    this.send(encoding.toUint8Array(enc));
  }

  private broadcastAwareness() {
    const localId = this.awareness.clientID;
    const update = awarenessProtocol.encodeAwarenessUpdate(this.awareness, [localId]);
    this.sendAwarenessUpdate(update);
  }

  private onMessage(message: Uint8Array) {
    const decoder = decoding.createDecoder(message);
    const messageType = decoding.readVarUint(decoder);

    if (messageType === MESSAGE_SYNC) {
      const enc = encoding.createEncoder();
      encoding.writeVarUint(enc, MESSAGE_SYNC);
      syncProtocol.readSyncMessage(decoder, enc, this.doc, this.origin);
      const reply = encoding.toUint8Array(enc);
      if (reply.length > 1) this.send(reply);
      return;
    }

    if (messageType === MESSAGE_AWARENESS) {
      const update = decoding.readVarUint8Array(decoder);
      awarenessProtocol.applyAwarenessUpdate(this.awareness, update, null);
      return;
    }
  }
}

