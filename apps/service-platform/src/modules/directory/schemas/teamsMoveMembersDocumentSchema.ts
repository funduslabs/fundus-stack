import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `TeamsMoveMembersDocument`.
 */
export const teamsMoveMembersDocumentSchema = z.object({
  data: z.object({
    type: z.literal("teams"),
    id: idSchema,
    relationships: z.object({
      /** The team the members move to. */
      target: z.object({ data: z.object({ type: z.literal("teams"), id: idSchema }) }),
      /** The members that move; each is a direct member of the team of the path. */
      members: z.object({
        data: z
          .array(z.object({ type: z.enum(["users", "service-accounts"]), id: idSchema }))
          .min(1)
          .max(200),
      }),
    }),
  }),
});
