import { z } from "zod";
import { secretRightSchema } from "./secretRightSchema.ts";

/** The OpenAPI component `SecretRightsMeta`. */
export const secretRightsMetaSchema = z.object({
  /** The rights the caller holds on the resource. */
  rights: z.array(secretRightSchema),
});
