import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";

/**
 * The OpenAPI component `AuthorizedResourcesList`.
 */
export const authorizedResourcesListSchema = z.object({
  resourceIds: z.array(z.string()),
  links: listLinksSchema,
});
