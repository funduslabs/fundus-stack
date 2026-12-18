import { hashOfCredential } from "@fundusstack/server";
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
  const withhold = new Set(["cookie"]);
  if (credential === "public")
    return { shouldForward: true, headers, withhold: withhold.add("authorization") };
  let jwt: string | undefined;
  let credentialHash: string | undefined;
  for (const presented of presentedCredentialsOf(request, "platform")) {
    const exchange = await exchangeCredential({ ...input, credential: presented, receiver: "platform" });
    if (exchange.kind === "failed") return { shouldForward: false, answer: exchange.answer };
    if (exchange.kind === "token") {
      jwt = exchange.token;
      credentialHash = hashOfCredential(presented.value);
      break;
    }
  }
  if (jwt === undefined || credentialHash === undefined) {
    if (authorization !== null && !BEARER_JWT.test(authorization)) withhold.add("authorization");
    return { shouldForward: true, headers, withhold };
  }
  const caller = callerOfToken(jwt);
  input.fields.identifyCaller(caller);
  headers["authorization"] = `Bearer ${jwt}`;
  return {
    shouldForward: true,
    headers,
    withhold,
    credentialHash,
    ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
  };
}

/** The request goes to the platform as it came. */
function unchanged(): IPlatformForwarding {
  return { shouldForward: true, headers: {}, withhold: new Set() };
}
