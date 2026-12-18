import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { protectedResourceMetadataOf } from "./protectedResourceMetadataOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetProtectedResourceMetadataRequest } from "../interfaces/GetProtectedResourceMetadataRequest.ts";

/**
 * `GET /.well-known/oauth-protected-resource/{resourcePath}`: the
 * Protected Resource Metadata of a product's OAuth resource.
 *
 * @param context - The request.
 * @param input - The validated path.
 * @returns The answer, or `404`.
 */
export async function getProtectedResourceMetadataHandler(
  context: RequestContext,
  input: GetProtectedResourceMetadataRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const metadata = protectedResourceMetadataOf(context, { path: `/${input.path.resourcePath}` });
  if (!metadata.isOk) return metadata;
  return ok({
    status: 200,
    document: metadata.value,
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  });
}
