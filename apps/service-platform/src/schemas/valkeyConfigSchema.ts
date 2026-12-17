import { z } from "zod";

/** Valkey: realtime fan-out between replicas (pub/sub, ADR G-0011 §8.7). */
export const valkeyConfigSchema = z.object({
  /** Connection URL, `redis://[user:password@]host:port[/db]`; a reference such as `${env:NAME}` when it holds a password. */
  url: z.string().min(1),
});
