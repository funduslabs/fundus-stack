import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { protectedResourceMetadataOf } from "./protectedResourceMetadataOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetProtectedResourceMetadataRequest } from "../interfaces/IGetProtectedResourceMetadataRequest.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * `GET /.well-known/oauth-protected-resource/{resourcePath}`: the
 * Protected Resource Metadata of a product's OAuth resource.
 *
 * @param context - The request.
 * @param input - The validated path.
 * @returns The answer, or `404`.
 */
export async function getProtectedResourceMetadataHandler(
  context: IRequestContext,
  input: IGetProtectedResourceMetadataRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const metadata = protectedResourceMetadataOf(context, { path: `/${input.path.resourcePath}` });
  if (!metadata.isOk) return metadata;
  return ok({
    status: 200,
    document: metadata.value,
    headers: {
      "cache-control": `public, max-age=${Math.floor(usePlatformConfig().durations.jwksMaxAge / 1000)}`,
    },
  });
}
