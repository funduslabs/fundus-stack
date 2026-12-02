import { FundusError } from "@funduslabs/core";
import type { FakePlatformState } from "../interfaces/FakePlatformState.ts";
import type { ProductJwtInput } from "../interfaces/ProductJwtInput.ts";

/** Lifetime of a product JWT (ADR G-0012 §4). */
const PRODUCT_JWT_SECONDS = 60;

/**
 * Mints the JWT the proxy sends to the product with every request, with
 * exactly the claims of ADR G-0012 §4: `iss`, `aud` (the slug), `sub`,
 * `principalType`, `tenantId`, `act` for an acting application, `jti`,
 * `iat` and `exp` 60 seconds later; header `typ: JWT`.
 */
export async function mintProductJwt(state: FakePlatformState, input: ProductJwtInput): Promise<string> {
  const principal = state.principals.get(input.principalId);
  if (principal === undefined) throw new FundusError("not_found", `No principal ${input.principalId}.`);
  return state.signer.sign({
    claims: {
      iss: state.issuer,
      aud: state.manifest.id,
      sub: principal.id,
      principalType: principal.type,
      tenantId: principal.tenantId,
      ...(input.applicationId === undefined ? {} : { act: { sub: input.applicationId } }),
    },
    type: "JWT",
    lifetimeSeconds: PRODUCT_JWT_SECONDS,
  });
}
