import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `TeamMemberIdentifier`.
 */
export const teamMemberIdentifierSchema = z.object({
  type: z.enum(["users", "service-accounts"]),
  id: idSchema,
  meta: z
    .object({
      /**
       * What the member is given directly, by its teams and by the teams above them; without the built-in `member`. Only for callers with `platform.view_access`.
       */
      access: z
        .object({
          /**
           * The roles, each once.
           */
          roles: z.array(
            z.object({
              id: idSchema,
              /**
               * Whether the role is given to the member itself.
               */
              isDirect: z.boolean(),
              /**
               * Ids of the teams that pass the role on.
               */
              teamIds: z.array(idSchema),
            }),
          ),
          /**
           * Ids of the permissions given without a role.
           */
          permissionIds: z.array(z.string()),
        })
        .optional(),
    })
    .optional(),
});
