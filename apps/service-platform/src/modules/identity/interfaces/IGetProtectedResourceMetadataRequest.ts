import type { z } from "zod";
import type { getProtectedResourceMetadataPathSchema } from "../schemas/getProtectedResourceMetadataPathSchema.ts";

/**
 * What `getProtectedResourceMetadataHandler` reads from the request.
 */
export interface IGetProtectedResourceMetadataRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getProtectedResourceMetadataPathSchema>;
}
