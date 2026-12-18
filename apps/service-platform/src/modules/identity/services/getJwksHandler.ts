import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { publishedJwks } from "../../../services/publishedJwks.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * `GET /auth/oauth/jwks`: the public signing keys, cacheable for
 * `durations.jwksMaxAge`.
 *
 * @param context - The request.
 * @returns The answer, or why the keys could not be loaded.
 */
export async function getJwksHandler(
  context: RequestContext,
): Promise<IResult<OperationResult, RequestError>> {
  const keys = await publishedJwks(context);
  if (!keys.isOk) return keys;
  return ok({
    status: 200,
    document: { keys: keys.value },
    headers: {
      "cache-control": `public, max-age=${Math.floor(usePlatformConfig().durations.jwksMaxAge / 1000)}`,
    },
  });
}
