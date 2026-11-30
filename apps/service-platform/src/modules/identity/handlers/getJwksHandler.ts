import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { publishedJwks } from "../../../shared/signing/index.ts";

/**
 * `GET /auth/oauth/jwks`: the public signing keys, cacheable for
 * `durations.jwksMaxAge`.
 */
export const getJwksHandler: OperationHandler<"getJwks"> = async (context) => ({
  status: 200,
  document: { keys: await publishedJwks(context) },
  headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
});
