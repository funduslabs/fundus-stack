import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { decodeJwt } from "jose";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IClientAuthenticationFields } from "../interfaces/IClientAuthenticationFields.ts";
import type { IPresentedClient } from "../interfaces/IPresentedClient.ts";
import { invalidClientError } from "./invalidClientError.ts";

/** `Authorization: Basic <base64>`. */
const BASIC = /^Basic +([A-Za-z0-9+/]+=*)$/iu;

/** The only `client_assertion_type` (RFC 7523 §2.2). */
const JWT_BEARER = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";

/**
 * The client authentication of a request: HTTP Basic (`client_secret_basic`,
 * both form-urlencoded, RFC 6749 §2.3.1), a signed assertion
 * (`private_key_jwt`) or only `client_id` (`none`). Nothing is verified
 * here. A secret in the body is refused before the body is validated.
 *
 * @param context - The request.
 * @param body - The form body.
 * @returns The presented client, or `undefined` when the request names none.
 * Fails with `invalid_client` for two methods at once or a broken assertion.
 */
export function readClientAuthentication(
  context: IRequestContext,
  body: IClientAuthenticationFields,
): IResult<IPresentedClient | undefined, IRequestError> {
  const header = context.request.headers.get("authorization")?.trim() ?? "";
  const basic = BASIC.exec(header)?.[1];
  const hasAssertion = body.client_assertion !== undefined || body.client_assertion_type !== undefined;
  if (basic !== undefined && hasAssertion) return err(invalidClientError());
  if (hasAssertion) return readAssertion(body);
  if (basic !== undefined) return ok(readBasic(basic));
  return ok(body.client_id === undefined ? undefined : { method: "none", clientId: body.client_id });
}

/** The client id and secret of HTTP Basic. */
function readBasic(encoded: string): IPresentedClient | undefined {
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator < 0) return undefined;
  return {
    method: "client_secret_basic",
    clientId: decodeURIComponent(decoded.slice(0, separator).replaceAll("+", " ")),
    secret: decodeURIComponent(decoded.slice(separator + 1).replaceAll("+", " ")),
  };
}

/** The assertion and the client it names in `sub`, which `client_id` must repeat when sent. */
function readAssertion(body: IClientAuthenticationFields): IResult<IPresentedClient, IRequestError> {
  const assertion = body.client_assertion;
  if (body.client_assertion_type !== JWT_BEARER || assertion === undefined) return err(invalidClientError());
  const clientId = subjectOf(assertion);
  if (clientId === undefined || (body.client_id !== undefined && body.client_id !== clientId))
    return err(invalidClientError());
  return ok({ method: "private_key_jwt", clientId, assertion });
}

/** The unverified `sub` of a JWT, or `undefined` when there is none. */
function subjectOf(assertion: string): string | undefined {
  const decoded = attemptSync(() => decodeJwt(assertion));
  return decoded.isOk ? decoded.value.sub : undefined;
}
