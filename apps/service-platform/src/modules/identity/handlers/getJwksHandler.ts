import type { OperationResult } from "@fundusstack/server";
import { publishedJwks } from "../../../shared/signing/publishedJwks.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * `GET /auth/oauth/jwks`: the public signing keys, cacheable for
 * `durations.jwksMaxAge`.
 */
export async function getJwksHandler(context: RequestContext): Promise<OperationResult> {
  return {
    status: 200,
    document: { keys: await publishedJwks(context) },
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  };
}
