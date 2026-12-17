import { hashOfCredential, readBearerToken, readCookie, sessionCookieNames } from "@fundusstack/server";
import { callerOfToken } from "../forwarding/callerOfToken.ts";
import { exchangeCredential } from "./exchangeCredential.ts";
import type { ExchangeInput } from "./interfaces/ExchangeInput.ts";
import type { PlatformForwarding } from "./interfaces/PlatformForwarding.ts";
import type { PresentedCredential } from "./interfaces/PresentedCredential.ts";
import { hasSessionCookie, withoutSessionCookies } from "./sessionCookies.ts";

/** Prefix of the access tokens of service accounts, the opaque tokens the platform's operations accept. */
const SERVICE_ACCOUNT_TOKEN_PREFIX = "fcat_";

/** `Authorization: Bearer` with a compact JWT, the one credential of a client that is passed on. */
const BEARER_JWT = /^Bearer +[\w-]+\.[\w-]+\.[\w-]+$/iu;

/** The request goes to the platform as it came. */
const UNCHANGED: PlatformForwarding = { forward: true, headers: {}, withhold: new Set() };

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
export async function replaceCredentials(input: ExchangeInput): Promise<PlatformForwarding> {
  const { request } = input.fields;
  const cookie = request.headers.get("cookie");
  const authorization = request.headers.get("authorization");
  if (!hasSessionCookie(cookie) && authorization === null) return UNCHANGED;
  const credential = await input.application.platformOperations.credentialOf({
    method: request.method,
    path: input.rawPath,
  });
  if (credential === "forwarded" || credential === "unchanged") return UNCHANGED;
  const otherCookies = withoutSessionCookies(cookie);
  const headers: Record<string, string> = otherCookies === undefined ? {} : { cookie: otherCookies };
  const withhold = new Set(["cookie"]);
  if (credential === "public") return { forward: true, headers, withhold: withhold.add("authorization") };
  let jwt: string | undefined;
  let credentialHash: string | undefined;
  for (const presented of credentialsOf(request)) {
    const exchange = await exchangeCredential({ ...input, credential: presented, receiver: "platform" });
    if (exchange.kind === "failed") return { forward: false, answer: exchange.answer };
    if (exchange.kind === "token") {
      jwt = exchange.token;
      credentialHash = hashOfCredential(presented.value);
      break;
    }
  }
  if (jwt === undefined || credentialHash === undefined) {
    if (authorization !== null && !BEARER_JWT.test(authorization)) withhold.add("authorization");
    return { forward: true, headers, withhold };
  }
  const caller = callerOfToken(jwt);
  input.fields.identifyCaller(caller);
  headers["authorization"] = `Bearer ${jwt}`;
  return {
    forward: true,
    headers,
    withhold,
    credentialHash,
    ...(caller.tenantId === undefined ? {} : { tenantId: caller.tenantId }),
  };
}

/** The credentials to exchange: the user session, the operator session (on the operator address) and the token of a service account. */
function credentialsOf(request: Request): PresentedCredential[] {
  const credentials: PresentedCredential[] = [];
  const session = cookieOf(request, sessionCookieNames.user);
  if (session !== undefined) credentials.push({ kind: "session", value: session });
  const operator = cookieOf(request, sessionCookieNames.operator);
  if (operator !== undefined) credentials.push({ kind: "operator", value: operator });
  const token = readBearerToken(request);
  if (token?.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX) === true) {
    credentials.push({ kind: "bearer", value: token });
  }
  return credentials;
}

/** A session cookie of a request; a cookie that cannot be decoded is none. */
function cookieOf(request: Request, name: string): string | undefined {
  try {
    return readCookie(request, name);
  } catch {
    return undefined;
  }
}
