import type { z } from "zod";
import type { listServiceAccountPermissionsPathSchema } from "../schemas/listServiceAccountPermissionsPathSchema.ts";

/**
 * What `listServiceAccountPermissionsHandler` reads from the request.
 */
export interface ListServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listServiceAccountPermissionsPathSchema>;
}
