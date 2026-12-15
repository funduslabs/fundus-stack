import type { z } from "zod";
import type { deleteLocalModuleHeadersSchema } from "../schemas/deleteLocalModuleHeadersSchema.ts";
import type { deleteLocalModulePathSchema } from "../schemas/deleteLocalModulePathSchema.ts";

/**
 * What `deleteLocalModuleHandler` reads from the request.
 */
export interface DeleteLocalModuleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteLocalModulePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteLocalModuleHeadersSchema>;
}
