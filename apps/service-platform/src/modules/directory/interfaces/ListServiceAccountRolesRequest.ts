import type { z } from "zod";
import type { listServiceAccountRolesPathSchema } from "../schemas/listServiceAccountRolesPathSchema.ts";

/**
 * What `listServiceAccountRolesHandler` reads from the request.
 */
export interface ListServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listServiceAccountRolesPathSchema>;
}
