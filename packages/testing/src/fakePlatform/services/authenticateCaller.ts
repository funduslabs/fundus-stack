import { FundusError } from "@fundusstack/core";
import type { JWTPayload } from "jose";
import type { FakeCaller } from "../interfaces/FakeCaller.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/**
 * Authenticates a call of the platform API (policy § 9.7): the product's JWT
 * for itself (`aud: platform`, `sub` the slug), a JWT it exchanged for its
 * caller (`aud: platform`, `act` the slug, `sub` a user or service account
 * the fake platform knows in that tenant), or, until FUN-190 part B, a
 * product JWT it forwards (`aud: <slug>`, such a principal). The tenant must
 * still exist, so a token from before `reset` no longer works. Anything else
 * is `401`.
 */
export async function authenticateCaller(input: FakeRequest): Promise<FakeCaller> {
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
    return { tenantId: credentialTenant, credential: "productCredential" };
  }
  const exchanged = actor === slug ? principalOf(state, credential) : undefined;
  if (exchanged !== undefined) return { ...exchanged, credential: "exchangedJwt" };
  const forwarded = token === undefined ? undefined : await state.signer.verify(token, slug);
  const principal = principalOf(state, forwarded);
  if (principal !== undefined) return { ...principal, credential: "productJwt" };
  throw new FundusError("unauthenticated", "A valid JWT of the product or of its caller is required.", {
    status: 401,
  });
}

/** The tenant and subject of a verified JWT whose `sub` the fake platform knows in its `tenantId`. */
function principalOf(
  state: FakeRequest["state"],
  claims: JWTPayload | undefined,
): Pick<FakeCaller, "tenantId" | "subject"> | undefined {
  const principal = claims?.sub === undefined ? undefined : state.principals.get(claims.sub);
  if (principal === undefined || claims?.["tenantId"] !== principal.tenantId) return undefined;
  if (!state.tenants.has(principal.tenantId)) return undefined;
  return { tenantId: principal.tenantId, subject: { type: principal.type, id: principal.id } };
}
