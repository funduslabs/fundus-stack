import type { z } from "zod";
import type { protectedResourceMetadataSchema } from "../schemas/protectedResourceMetadataSchema.ts";

/**
 * The OpenAPI component `ProtectedResourceMetadata`, as its zod schema outputs it.
 */
export type IProtectedResourceMetadata = z.infer<typeof protectedResourceMetadataSchema>;
