import type { z } from "zod";
import type { openIdProviderMetadataSchema } from "../schemas/openIdProviderMetadataSchema.ts";

/**
 * The discovery document of an identity provider, as far as the platform reads it.
 */
export type IOpenIdProviderMetadata = z.infer<typeof openIdProviderMetadataSchema>;
