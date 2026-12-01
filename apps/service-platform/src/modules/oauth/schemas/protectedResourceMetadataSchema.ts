import { z } from "zod";

/**
 * The OpenAPI component `ProtectedResourceMetadata`.
 */
export const protectedResourceMetadataSchema = z.object({
  /**
   * @example "https://acme.example.com/api/mcp-gateway/mcp/sales"
   */
  resource: z.string(),
  /**
   * The tenant issuer.
   *
   * @example ["https://acme.example.com/"]
   */
  authorization_servers: z.array(z.string()),
  bearer_methods_supported: z.array(z.literal("header")).optional(),
  /**
   * The product's name from its manifest.
   */
  resource_name: z.string().optional(),
  resource_documentation: z.string().optional(),
});
