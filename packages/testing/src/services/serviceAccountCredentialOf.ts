import type { IFakeCredential } from "../interfaces/IFakeCredential.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import { basicClientOf } from "./basicClientOf.ts";
import { isSameSecret } from "./isSameSecret.ts";

/**
 * The credential a token request authenticates with as a service account
 * created through the API (`client_secret_basic`: the account's id and one
 * of its secrets that is not revoked).
 *
 * @param state - The fake platform's state, with its service accounts.
 * @param header - The `Authorization` header of the request, if any.
 * @returns The service account's id and the credential, or `undefined`.
 */
export function serviceAccountCredentialOf(
  state: Pick<IFakePlatformState, "serviceAccounts">,
  header: string | undefined,
): { readonly serviceAccountId: string; readonly credential: IFakeCredential } | undefined {
  const client = basicClientOf(header);
  const serviceAccount = client === undefined ? undefined : state.serviceAccounts.get(client.id);
  if (client === undefined || serviceAccount === undefined) return undefined;
  const credential = [...serviceAccount.credentials.values()].find((open) =>
    isSameSecret(client.secret, open.secret),
  );
  return credential === undefined ? undefined : { serviceAccountId: serviceAccount.id, credential };
}
