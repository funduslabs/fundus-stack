import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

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
   * How many principals hold the role directly; users who hold it through a team are not counted. Only in the list of roles, and absent for the built-in `member`, which every active user holds.
   *
   * Read-only: set by the server, ignored in requests.
   */
  assigneeCounts: z
    .object({
      users: z.number().int().min(0),
      teams: z.number().int().min(0),
      serviceAccounts: z.number().int().min(0),
    })
    .optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
