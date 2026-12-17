import type { z } from "zod";
import type { listServiceAccountPermissionsPathSchema } from "../schemas/listServiceAccountPermissionsPathSchema.ts";
import type { listServiceAccountPermissionsQuerySchema } from "../schemas/listServiceAccountPermissionsQuerySchema.ts";

/**
 * What `listServiceAccountPermissionsHandler` reads from the request.
 */
export interface ListServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listServiceAccountPermissionsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listServiceAccountPermissionsQuerySchema>;
}
