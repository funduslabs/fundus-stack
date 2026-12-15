import { FundusError } from "@fundusstack/core";
import type { FakePlatformState } from "../interfaces/FakePlatformState.ts";
import type { ProductJwtInput } from "../interfaces/ProductJwtInput.ts";

/** Lifetime of a product JWT (policy § 9.6). */
const PRODUCT_JWT_SECONDS = 60;

/**
 * Mints the JWT the proxy sends to the product with every request, with
 * exactly the claims of policy § 9.6: `iss`, `aud` (the slug), `sub`,
 * `tenantId`, `client_id` (the application, else `platform` for a user and
 * the service account itself), `jti`, `iat` and `exp` 60 seconds later;
 * header `typ: at+jwt`.
 */
export async function mintProductJwt(state: FakePlatformState, input: ProductJwtInput): Promise<string> {
  const principal = state.principals.get(input.principalId);
  if (principal === undefined) throw new FundusError("not_found", `No principal ${input.principalId}.`);
  const ownClientId = principal.type === "user" ? "platform" : principal.id;
  return state.signer.sign({
    claims: {
      iss: state.issuer,
      aud: state.manifest.slug,
      sub: principal.id,
      tenantId: principal.tenantId,
      client_id: input.applicationId ?? ownClientId,
    },
    type: "at+jwt",
    lifetimeSeconds: PRODUCT_JWT_SECONDS,
  });
}
