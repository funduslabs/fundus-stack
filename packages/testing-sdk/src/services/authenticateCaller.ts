import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { JWTPayload } from "jose";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/**
 * Authenticates a call of the platform API (policy § 9.7): the product's JWT
 * for itself (`aud: platform`, `sub` the slug), a JWT it exchanged for its
 * caller (`aud: platform`, `act` the slug, `sub` a user or service account
 * the fake platform knows in that tenant). The tenant must still exist, so a
 * token from before `reset` no longer works. Anything else is `401`, the JWT
 * the product received (`aud: <slug>`) too: a service never sends it on.
 *
 * @param input - The request, whose `Authorization` header is checked, and the shared state.
 * @returns The caller with its tenant and subject, or `unauthenticated`.
 */
export async function authenticateCaller(input: IFakeRequest): Promise<IResult<IFakeCaller, IFakeError>> {
  const { state } = input;
  const token = BEARER_PATTERN.exec(input.request.headers.authorization ?? "")?.[1];
  const credential = token === undefined ? undefined : await state.signer.verify(token, "platform");
  const caller = credential === undefined ? undefined : callerOf(state, credential);
  if (caller !== undefined) return ok(caller);
  return err({ code: "unauthenticated", detail: "A valid JWT of the product or of its caller is required." });
}

/** The caller of a verified JWT: the product itself without `act`, its caller with `act` the slug. */
function callerOf(state: IFakeRequest["state"], credential: JWTPayload): IFakeCaller | undefined {
  const act = credential["act"];
  const actor = typeof act === "object" && act !== null && "sub" in act ? act.sub : undefined;
  if (actor === undefined) return productOf(state, credential);
  return actor === state.manifest.slug ? principalOf(state, credential) : undefined;
}

/** The tenant of the product's JWT for itself, whose `sub` is the slug; the tenant must still exist. */
function productOf(state: IFakeRequest["state"], credential: JWTPayload): IFakeCaller | undefined {
  const tenantId = credential["tenantId"];
  if (credential.sub !== state.manifest.slug || typeof tenantId !== "string") return undefined;
  return state.tenants.has(tenantId) ? { tenantId } : undefined;
}

/** The tenant and subject of a verified JWT whose `sub` the fake platform knows in its `tenantId`. */
function principalOf(state: IFakeRequest["state"], claims: JWTPayload): IFakeCaller | undefined {
  const principal = claims.sub === undefined ? undefined : state.principals.get(claims.sub);
  if (principal === undefined || claims["tenantId"] !== principal.tenantId) return undefined;
  if (!state.tenants.has(principal.tenantId)) return undefined;
  return { tenantId: principal.tenantId, subject: { type: principal.type, id: principal.id } };
}
