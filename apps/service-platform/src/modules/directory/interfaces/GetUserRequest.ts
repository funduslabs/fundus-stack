import type { z } from "zod";
import type { getUserPathSchema } from "../schemas/getUserPathSchema.ts";
import type { getUserQuerySchema } from "../schemas/getUserQuerySchema.ts";

/**
 * What `getUserHandler` reads from the request.
 */
export interface GetUserRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getUserPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getUserQuerySchema>;
}
