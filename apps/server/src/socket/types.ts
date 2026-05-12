export type RoomId = string;

export type ClientToServerEvents = {
  "room:join": (payload: { roomId: RoomId; user: { name: string } }) => void;
  "yjs:message": (payload: { roomId: RoomId; message: ArrayBuffer }) => void;
};

export type ServerToClientEvents = {
  "room:joined": (payload: { roomId: RoomId; clientId: string }) => void;
  "room:users": (payload: { roomId: RoomId; users: Array<{ clientId: string; name: string }> }) => void;
  "yjs:message": (payload: { roomId: RoomId; message: ArrayBuffer }) => void;
  "error": (payload: { message: string }) => void;
};

