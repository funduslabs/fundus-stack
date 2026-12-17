import type { IAuthorization } from "../interfaces/IAuthorization.ts";

/**
 * The product the application wants to act in, by name.
 *
 * @param authorization The authorization.
 * @returns The product's name, its slug without one, `null` for sign-in only.
 */
export function productNameOf(authorization: IAuthorization): string | null {
  return authorization.product === null ? null : (authorization.productName ?? authorization.product);
}
