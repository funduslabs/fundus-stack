import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { authorizationServerMetadataOf } from "../services/authorizationServerMetadataOf.ts";

/**
 * `GET /.well-known/oauth-authorization-server`: the tenant's
 * Authorization Server Metadata, cacheable for `durations.jwksMaxAge`.
 */
export const getAuthorizationServerMetadataHandler: OperationHandler<
  "getAuthorizationServerMetadata"
> = async (context) => ({
  status: 200,
  document: authorizationServerMetadataOf(context),
  headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
});
