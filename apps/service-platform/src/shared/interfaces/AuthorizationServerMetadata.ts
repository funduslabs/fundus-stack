import type { z } from "zod";
import type { authorizationServerMetadataSchema } from "../schemas/authorizationServerMetadataSchema.ts";

/**
 * The OpenAPI component `AuthorizationServerMetadata`, as its zod schema outputs it.
 */
export type AuthorizationServerMetadata = z.output<typeof authorizationServerMetadataSchema>;
