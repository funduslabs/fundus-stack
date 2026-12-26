import { readRequestText, toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { oauthError } from "../errors/oauthError.ts";

/**
 * Route middleware of the token and revocation endpoints: a `client_secret`
 * in the form body is `401` `invalid_client`: secrets come only with HTTP
 * Basic. Schema validation would drop the member silently.
 *
 * @returns The middleware.
 */
export function refuseSecretInBody(): Middleware {
  return async (event, next) => {
    const body = await readRequestText(event, { shouldKeepBody: true });
    if (!body.isOk) return toHttpError(body.error);
    const form = new URLSearchParams(body.value);
    if (form.has("client_secret")) {
      return toHttpError(oauthError("invalid_client", "Send the client secret with HTTP Basic."));
    }
    return next();
  };
}
