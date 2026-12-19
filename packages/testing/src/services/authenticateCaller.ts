import { err, type IResult, ok } from "@fundusstack/core";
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
  const slug = state.manifest.slug;
  const credential = token === undefined ? undefined : await state.signer.verify(token, "platform");
  const credentialTenant = credential?.["tenantId"];
  const act = credential?.["act"];
  const actor = typeof act === "object" && act !== null && "sub" in act ? act.sub : undefined;
  if (
    credential !== undefined &&
    credential.sub === slug &&
    actor === undefined &&
    typeof credentialTenant === "string" &&
    state.tenants.has(credentialTenant)
  ) {
    return ok({ tenantId: credentialTenant });
  }
  const exchanged = actor === slug ? principalOf(state, credential) : undefined;
  if (exchanged !== undefined) return ok(exchanged);
  return err({ code: "unauthenticated", detail: "A valid JWT of the product or of its caller is required." });
}

/** The tenant and subject of a verified JWT whose `sub` the fake platform knows in its `tenantId`. */
function principalOf(state: IFakeRequest["state"], claims: JWTPayload | undefined): IFakeCaller | undefined {
  const principal = claims?.sub === undefined ? undefined : state.principals.get(claims.sub);
  if (principal === undefined || claims?.["tenantId"] !== principal.tenantId) return undefined;
  if (!state.tenants.has(principal.tenantId)) return undefined;
  return { tenantId: principal.tenantId, subject: { type: principal.type, id: principal.id } };
}
