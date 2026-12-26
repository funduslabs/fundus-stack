import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IMintProductJwtArgs } from "../interfaces/IMintProductJwtArgs.ts";

/** Lifetime of a product JWT (policy § 9.6). */
const PRODUCT_JWT_SECONDS = 60;

/**
 * Mints the JWT the proxy sends to the product with every request, with
 * exactly the claims of policy § 9.6: `iss`, `aud` (the slug), `sub`,
 * `tenantId`, `client_id` (the application, else `platform` for a user and
 * the service account itself), `jti`, `iat` and `exp` 60 seconds later;
 * header `typ: at+jwt`. `not_found` for a principal the fake platform does
 * not know.
 *
 * @param state - The fake platform's state, with its principals, issuer, manifest and signer.
 * @param input - The principal the request is made for and the application it used, if any.
 * @returns The signed JWT, or `not_found` for an unknown principal.
 */
export async function mintProductJwt(
  state: IFakePlatformState,
  input: IMintProductJwtArgs,
): Promise<IResult<string, IFakeError>> {
  const principal = state.principals.get(input.principalId);
  if (principal === undefined)
    return err({ code: "not_found", detail: `No principal ${input.principalId}.` });
  const ownClientId = principal.type === "user" ? "platform" : principal.id;
  const jwt = await state.signer.sign({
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
  return ok(jwt);
}
