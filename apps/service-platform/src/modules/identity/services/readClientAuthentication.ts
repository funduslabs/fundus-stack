import type { TokenRequestBody } from "../../../generated/interfaces/TokenRequestBody.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductClient } from "../interfaces/ProductClient.ts";

/** `Authorization: Basic <base64>`. */
const BASIC = /^Basic +([A-Za-z0-9+/]+=*)$/iu;

/**
 * The client id and secret of a token request: HTTP Basic
 * (`client_secret_basic`, both form-urlencoded, RFC 6749 §2.3.1) or
 * `client_id` and `client_secret` in the body (`client_secret_post`);
 * `undefined` without both.
 */
export function readClientAuthentication(
  context: RequestContext,
  body: TokenRequestBody,
): ProductClient | undefined {
  const basic = BASIC.exec(context.request.headers.get("authorization")?.trim() ?? "")?.[1];
  if (basic !== undefined) {
    const decoded = Buffer.from(basic, "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 0) return undefined;
    return {
      clientId: decodeURIComponent(decoded.slice(0, separator).replaceAll("+", " ")),
      secret: decodeURIComponent(decoded.slice(separator + 1).replaceAll("+", " ")),
    };
  }
  if (!("client_secret" in body) || body.client_id === undefined || body.client_secret === undefined)
    return undefined;
  return { clientId: body.client_id, secret: body.client_secret };
}
