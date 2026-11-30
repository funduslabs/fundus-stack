import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { protectedResourceMetadataOf } from "../services/protectedResourceMetadataOf.ts";

/**
 * `GET /.well-known/oauth-protected-resource/{resourcePath}`: the
 * Protected Resource Metadata of a product's OAuth resource.
 */
export const getProtectedResourceMetadataHandler: OperationHandler<"getProtectedResourceMetadata"> = async (
  context,
  input,
) => ({
  status: 200,
  document: protectedResourceMetadataOf(context, { path: `/${input.path.resourcePath}` }),
  headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
});
