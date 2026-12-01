import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `RolesAttributes`.
 */
export const rolesAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(500).optional(),
  /**
   * `owner` holds every permission and cannot be changed. `admin` and `member` can change their permissions but not their name. `member` is held by every active user. Null: a custom role.
   *
   * Read-only: set by the server, ignored in requests.
   */
  builtIn: z.union([z.literal("owner"), z.literal("admin"), z.literal("member"), z.null()]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
