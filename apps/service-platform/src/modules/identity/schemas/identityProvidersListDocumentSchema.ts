import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { identityProvidersSchema } from "./identityProvidersSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersListDocument`.
 */
export const identityProvidersListDocumentSchema = z.object({
  data: z.array(identityProvidersSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
