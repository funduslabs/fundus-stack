import type { z } from "zod";
import type { getUserSessionPathSchema } from "../schemas/getUserSessionPathSchema.ts";
import type { getUserSessionQuerySchema } from "../schemas/getUserSessionQuerySchema.ts";

/**
 * What `getUserSessionHandler` reads from the request.
 */
export interface GetUserSessionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getUserSessionPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getUserSessionQuerySchema>;
}
