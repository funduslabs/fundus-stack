import type { z } from "zod";
import type { revealSecretPathSchema } from "../schemas/revealSecretPathSchema.ts";

/** What `revealSecretHandler` reads from the request. */
export interface IRevealSecretRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof revealSecretPathSchema>;
}
