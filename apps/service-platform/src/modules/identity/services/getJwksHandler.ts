import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { publishedJwks } from "../../../services/publishedJwks.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * `GET /auth/oauth/jwks`: the public signing keys, cacheable for
 * `durations.jwksMaxAge`.
 *
 * @returns The answer, or why the keys could not be loaded.
 */
export async function getJwksHandler(): Promise<IResult<IOperationResult, IRequestError>> {
  const keys = await publishedJwks();
  if (!keys.isOk) return keys;
  return ok({
    status: 200,
    document: { keys: keys.value },
    headers: {
      "cache-control": `public, max-age=${Math.floor(usePlatformConfig().durations.jwksMaxAge / 1000)}`,
    },
  });
}
