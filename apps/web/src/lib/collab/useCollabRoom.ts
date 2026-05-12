import { useEffect, useMemo, useState } from "react";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness.js";
import { SocketIoYjsProvider } from "./SocketIoYjsProvider";
import { clientEnv } from "@/lib/env";

type PresenceUser = { name: string; color: string };

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue} 85% 60%)`;
}

export function useCollabRoom(opts: { roomId: string; name: string }) {
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [participants, setParticipants] = useState<Array<{ clientId: number; user: PresenceUser }>>([]);

  const roomKey = opts.roomId;
  const doc = useMemo(() => {
    void roomKey;
    return new Y.Doc();
  }, [roomKey]);
  const awareness = useMemo(() => new Awareness(doc), [doc]);

  useEffect(() => {
    const user: PresenceUser = { name: opts.name, color: colorFor(opts.name) };
    awareness.setLocalStateField("user", user);
  }, [awareness, opts.name]);

  useEffect(() => {
    const provider = new SocketIoYjsProvider({
      serverWsUrl: clientEnv.NEXT_PUBLIC_SERVER_WS,
      roomId: opts.roomId,
      name: opts.name,
      doc,
      awareness
    });

    const offStatus = provider.onStatus(setStatus);
    provider.connect();

    const updateParticipants = () => {
      const states = awareness.getStates();
      const list: Array<{ clientId: number; user: PresenceUser }> = [];
      for (const [clientId, st] of states.entries()) {
        const u = (st as { user?: PresenceUser }).user;
        if (u?.name) list.push({ clientId, user: u });
      }
      list.sort((a, b) => a.user.name.localeCompare(b.user.name));
      setParticipants(list);
    };

    updateParticipants();
    awareness.on("change", updateParticipants);

    return () => {
      awareness.off("change", updateParticipants);
      offStatus();
      provider.destroy();
    };
  }, [awareness, doc, opts.name, opts.roomId]);

  const text = useMemo(() => doc.getText("monaco"), [doc]);

  return { status, participants, doc, awareness, text };
}

