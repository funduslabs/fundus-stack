import type { OperationResult } from "@fundusstack/server";
import { authorizationServerMetadataOf } from "../services/authorizationServerMetadataOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * `GET /.well-known/oauth-authorization-server`: the tenant's
 * Authorization Server Metadata, cacheable for `durations.jwksMaxAge`.
 */
export async function getAuthorizationServerMetadataHandler(
  context: RequestContext,
): Promise<OperationResult> {
  return {
    status: 200,
    document: authorizationServerMetadataOf(context),
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  };
}
