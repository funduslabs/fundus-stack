import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { organizationsAttributesSchema } from "./organizationsAttributesSchema.ts";

/**
 * The `organizations` resource; the OpenAPI component `Organizations`.
 */
export const organizationsSchema = z.object({
  /** The JSON:API resource type. */
  type: z.literal("organizations"),
  /** The tenant id (`tenantId` in tokens and events). */
  id: idSchema,
  /** The organization's attributes. */
  attributes: organizationsAttributesSchema,
  /** Links of the resource. */
  links: z
    .object({
      /** The resource's own URL. */
      self: z.string().optional(),
    })
    .optional(),
});
