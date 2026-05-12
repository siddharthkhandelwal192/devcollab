import { z } from "zod";

const ClientEnvSchema = z.object({
  NEXT_PUBLIC_SERVER_HTTP: z.string().url(),
  NEXT_PUBLIC_SERVER_WS: z.string().url(),
});

export const clientEnv = ClientEnvSchema.parse({
  NEXT_PUBLIC_SERVER_HTTP: process.env.NEXT_PUBLIC_SERVER_HTTP,
  NEXT_PUBLIC_SERVER_WS: process.env.NEXT_PUBLIC_SERVER_WS,
});

