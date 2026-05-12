import * as decoding from "lib0/decoding.js";

// awareness update encoding:
// varUint(#clients), repeated:
//   varUint(clientId), varUint(clock), varString(json)
export function readAwarenessClientIds(update: Uint8Array) {
  const decoder = decoding.createDecoder(update);
  const num = decoding.readVarUint(decoder);
  const ids: number[] = [];
  for (let i = 0; i < num; i++) {
    const clientId = decoding.readVarUint(decoder);
    decoding.readVarUint(decoder); // clock
    decoding.readVarString(decoder); // state (json or "null")
    ids.push(clientId);
  }
  return ids;
}

