import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { serviceAccountsAttributesSchema } from "./serviceAccountsAttributesSchema.ts";
import { toManySchema } from "../../../shared/schemas/toManySchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `ServiceAccounts`.
 */
export const serviceAccountsSchema = z.object({
  type: z.literal("service-accounts"),
  id: idSchema,
  attributes: serviceAccountsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `users`.
       */
      owner: toOneSchema.optional(),
      /**
       * Links to `teams`.
       */
      teams: toManySchema.optional(),
      /**
       * Links to `roles` assigned directly; manage with `relationships/roles`.
       */
      roles: toManySchema.optional(),
      /**
       * Links to `permissions` given directly; manage with `relationships/permissions`.
       */
      permissions: toManySchema.optional(),
      /**
       * Links to `permissions`; read-only. Every permission the principal holds, evaluated in SpiceDB: given directly, through roles (including `member`), and through teams and, where `includeSubteams` is set, their parent teams. A product's permissions count only while the product is enabled for the tenant.
       *
       * Read-only: set by the server, ignored in requests.
       */
      effectivePermissions: toManySchema.optional(),
    })
    .optional(),
});
