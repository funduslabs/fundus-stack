import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `TenantsUpdateDocument`.
 */
export const tenantsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tenants"),
    id: idSchema,
    attributes: z.object({
      name: z.string().min(1).max(120).optional(),
      /**
       * Changed by operators only. `active` and `suspended`: reactivate and suspend. `deletion_due` marks the tenant for deletion (from `active` or `suspended`); `suspended` cancels the deletion; `being_deleted` starts the final deletion, which cannot be undone (from `deletion_due`, 30 days after the mark, else 409).
       */
      status: z.enum(["active", "suspended", "deletion_due", "being_deleted"]).optional(),
      defaultLocale: z.enum(["en", "de"]).optional(),
      settings: z
        .object({
          serviceAccounts: z
            .object({
              /**
               * @default "suspend"
               */
              onOwnerDeactivated: z.enum(["suspend", "keep"]).optional(),
            })
            .optional(),
          security: z
            .object({
              /**
               * Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.
               *
               * @default false
               */
              mfaRequired: z.boolean().optional(),
            })
            .optional(),
        })
        .optional(),
    }),
  }),
});
