import type { OperationResult } from "@fundusstack/server";
import { protectedResourceMetadataOf } from "../services/protectedResourceMetadataOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetProtectedResourceMetadataRequest } from "../interfaces/GetProtectedResourceMetadataRequest.ts";

/**
 * `GET /.well-known/oauth-protected-resource/{resourcePath}`: the
 * Protected Resource Metadata of a product's OAuth resource.
 */
export async function getProtectedResourceMetadataHandler(
  context: RequestContext,
  input: GetProtectedResourceMetadataRequest,
): Promise<OperationResult> {
  return {
    status: 200,
    document: protectedResourceMetadataOf(context, { path: `/${input.path.resourcePath}` }),
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  };
}
