import { z } from "zod";

/** SpiceDB, reached through its HTTP API. */
export const spiceDbConfigSchema = z.object({
  /** Base URL of the HTTP API, e.g. `http://spicedb:8443`. */
  url: z.url(),
  /** Preshared key SpiceDB was started with. */
  presharedKey: z.string().min(1),
});
