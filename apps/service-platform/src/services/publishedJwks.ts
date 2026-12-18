import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { PublicSigningJwk } from "../interfaces/PublicSigningJwk.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import { loadSigningKeySet } from "./loadSigningKeySet.ts";

/**
 * The public keys the JWKS lists now.
 */
export async function publishedJwks(
  context: SigningContext,
): Promise<IResult<PublicSigningJwk[], RequestError>> {
  const set = await loadSigningKeySet(context);
  return set.isOk ? ok(set.value.published.map((row) => row.publicJwk)) : set;
}
