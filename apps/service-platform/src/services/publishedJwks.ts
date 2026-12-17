import type { PublicSigningJwk } from "../interfaces/PublicSigningJwk.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";

/**
 * The public keys the JWKS lists now.
 */
export async function publishedJwks(context: SigningContext): Promise<PublicSigningJwk[]> {
  const { published } = await loadSigningKeySet(context);
  return published.map((row) => row.publicJwk);
}
