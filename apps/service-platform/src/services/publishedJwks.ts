import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPublicSigningJwk } from "../interfaces/IPublicSigningJwk.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";

/**
 * The public keys the JWKS lists now.
 *
 * @returns The public JWKs, or the error of loading the signing keys.
 */
export async function publishedJwks(): Promise<IResult<IPublicSigningJwk[], IRequestError>> {
  const set = await loadSigningKeySet();
  return set.isOk ? ok(set.value.published.map((row) => row.publicJwk)) : set;
}
