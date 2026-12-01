import { z } from "zod";

/**
 * Path parameters of `getProtectedResourceMetadata` (GET /.well-known/oauth-protected-resource/{resourcePath}).
 */
export const getProtectedResourceMetadataPathSchema = z.object({
  resourcePath: z.string(),
});
