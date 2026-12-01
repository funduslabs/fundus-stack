import { z } from "zod";
import { authorizationServerMetadataSchema } from "../../../shared/schemas/authorizationServerMetadataSchema.ts";

/**
 * The OpenAPI component `OpenIdConfiguration`.
 */
export const openIdConfigurationSchema = z.intersection(
  authorizationServerMetadataSchema,
  z.object({
    subject_types_supported: z.array(z.literal("public")),
    id_token_signing_alg_values_supported: z.array(z.literal("RS256")),
    claims_supported: z.array(z.string()).optional(),
    prompt_values_supported: z.array(z.string()).optional(),
    userinfo_endpoint: z.unknown().nonoptional(),
  }),
);
