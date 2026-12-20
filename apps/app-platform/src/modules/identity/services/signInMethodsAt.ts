import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IAuthMethod } from "@fundusstack/ui";
import { JSON_API } from "../../../constants/JSON_API.ts";
import { SIGN_IN_METHODS } from "../constants/SIGN_IN_METHODS.ts";
import { SIGN_IN_METHODS_PATH } from "../constants/SIGN_IN_METHODS_PATH.ts";
import type { ISignInMethodsDocument } from "../interfaces/ISignInMethodsDocument.ts";
import { authMethodsOf } from "./authMethodsOf.ts";

/**
 * The sign-in methods of the address (`GET /auth/sign-in-methods`).
 *
 * @param fetch The platform's `fetch`.
 * @returns The methods of the `LoginScreen`; the email code alone when they cannot be read.
 */
export async function signInMethodsAt(fetch: PlatformFetch): Promise<readonly IAuthMethod[]> {
  return fetch(SIGN_IN_METHODS_PATH, { headers: { accept: JSON_API } }).then(
    async (response) => {
      const document: ISignInMethodsDocument = await response.json();
      return authMethodsOf(document);
    },
    () => SIGN_IN_METHODS,
  );
}
