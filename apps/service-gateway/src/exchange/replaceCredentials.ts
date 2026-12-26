import { hashOfCredential } from "@fundusstack/server-sdk/http";
import { callerOfToken } from "../forwarding/callerOfToken.ts";
import { exchangeCredential } from "./exchangeCredential.ts";
import type { IReplaceCredentialsArgs } from "./interfaces/IReplaceCredentialsArgs.ts";
import type { IPlatformForwarding } from "./interfaces/IPlatformForwarding.ts";
import { presentedCredentialsOf } from "./presentedCredentialsOf.ts";
import { hasSessionCookie, withoutSessionCookies } from "./sessionCookies.ts";
import { usePlatformOperations } from "../clients/usePlatformOperations.ts";

/** `Authorization: Bearer` with a compact JWT, the one credential of a client that is passed on. */
const BEARER_JWT = /^Bearer +[\w-]+\.[\w-]+\.[\w-]+$/iu;

/**
 * The credentials of a request to an operation of the platform (policy
 * § 9.5 (2)), as its OpenAPI document says (`credentialOf`): an operation of
 * the authorisation server gets the request unchanged; a public one gets no
 * session cookie and no `Authorization`; on every other operation that takes
 * a JWT the session cookie or the service account's access token is
 * exchanged for a platform JWT, sent as the bearer token, and no session
 * cookie and no opaque token is passed on, also when none of them
 * authenticates anybody (the platform then answers as to a request without
 * one). A JWT of a service stays. The hash of the exchanged credential comes
 * along, so that an event stream can be closed when it is revoked. Every
 * other request goes on unchanged.
 *
 * @param input - The request fields, its raw path and what the exchange of a credential needs.
 * @returns The headers to set and withhold with the hash of the exchanged credential, or the answer of a failed exchange.
 */
export async function replaceCredentials(input: IReplaceCredentialsArgs): Promise<IPlatformForwarding> {
  const { request } = input.fields;
  const cookie = request.headers.get("cookie");
  const authorization = request.headers.get("authorization");
  if (!hasSessionCookie(cookie) && authorization === null) return unchanged();
  const credential = await usePlatformOperations().credentialOf({
    method: request.method,
    path: input.rawPath,
  });
  if (credential === "forwarded" || credential === "unchanged") return unchanged();
  const otherCookies = withoutSessionCookies(cookie);
  const headers: Record<string, string> = otherCookies === undefined ? {} : { cookie: otherCookies };
  if (credential === "public") {
    return { shouldForward: true, headers, withhold: new Set(["cookie", "authorization"]) };
  }
  return exchanged(input, headers, authorization);
}

/**
 * The request with the platform JWT of the first presented credential the
 * platform exchanges, and without the session cookies; without one, also
 * without an `Authorization` that is no JWT.
 */
async function exchanged(
  input: IReplaceCredentialsArgs,
  headers: Readonly<Record<string, string>>,
  authorization: string | null,
): Promise<IPlatformForwarding> {
  const withhold = new Set(["cookie"]);
  for (const presented of presentedCredentialsOf(input.fields.request, "platform")) {
    const exchange = await exchangeCredential({ ...input, credential: presented, receiver: "platform" });
    if (exchange.kind === "failed") return { shouldForward: false, answer: exchange.answer };
    if (exchange.kind === "token") {
      const credentialHash = hashOfCredential(presented.value);
      const caller = callerOfToken(exchange.token);
      input.fields.identifyCaller(caller);
      return {
        shouldForward: true,
        headers: { ...headers, authorization: `Bearer ${exchange.token}` },
        withhold,
        credentialHash,
        ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
      };
    }
  }
  if (authorization !== null && !BEARER_JWT.test(authorization)) withhold.add("authorization");
  return { shouldForward: true, headers, withhold };
}

/** The request goes to the platform as it came. */
function unchanged(): IPlatformForwarding {
  return { shouldForward: true, headers: {}, withhold: new Set() };
}
