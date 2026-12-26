import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import { basicClientOf } from "./basicClientOf.ts";
import { isSameSecret } from "./isSameSecret.ts";

/**
 * Whether a token request authenticates as the product's own service
 * account with `client_secret_basic` (RFC 6749 §2.3.1): its slug as client
 * id and its client secret, compared in constant time.
 *
 * @param state - The fake platform's state, with the product's manifest and client secret.
 * @param header - The `Authorization` header of the request, if any.
 * @returns Whether the credentials are the product's.
 */
export function isProductClient(state: IFakePlatformState, header: string | undefined): boolean {
  const client = basicClientOf(header);
  return (
    client !== undefined &&
    client.id === state.manifest.slug &&
    isSameSecret(client.secret, state.clientSecret)
  );
}
