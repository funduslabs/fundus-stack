import { z } from "zod";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";

/** zod schema of a resource identifier of `GET /teams/{id}/relationships/members`: a member with the access of its `meta`. */
export const teamMemberSchema: z.ZodType<ITeamMember> = z
  .object({
    type: z.enum(["users", "service-accounts"]),
    id: z.string().min(1),
    meta: z
      .object({
        access: z
          .object({
            roles: z.array(z.object({ id: z.string(), isDirect: z.boolean(), teamIds: z.array(z.string()) })),
            permissionIds: z.array(z.string()),
          })
          .optional(),
      })
      .optional(),
  })
  .transform(({ type, id, meta }) =>
    meta?.access === undefined ? { type, id } : { type, id, access: meta.access },
  );
