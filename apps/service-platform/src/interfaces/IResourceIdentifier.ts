import type { z } from "zod";
import type { resourceIdentifierSchema } from "../schemas/resourceIdentifierSchema.ts";

/**
 * The OpenAPI component `ResourceIdentifier`, as its zod schema outputs it.
 */
export type IResourceIdentifier = z.infer<typeof resourceIdentifierSchema>;
