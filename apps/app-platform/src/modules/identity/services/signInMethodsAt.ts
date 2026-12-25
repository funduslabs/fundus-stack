import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../../../constants/JSON_API.ts";
import { SIGN_IN_METHODS } from "../constants/SIGN_IN_METHODS.ts";
import { SIGN_IN_METHODS_PATH } from "../constants/SIGN_IN_METHODS_PATH.ts";
import type { ISignInMethodsDocument } from "../interfaces/ISignInMethodsDocument.ts";
import type { ISignInOffer } from "../interfaces/ISignInOffer.ts";
import { authMethodsOf } from "./authMethodsOf.ts";
import { privacyNoticeUrlsOf } from "./privacyNoticeUrlsOf.ts";

/**
 * The sign-in methods and the privacy notice of the address (`GET /auth/sign-in-methods`).
 *
 * @param fetch The platform's `fetch`.
 * @returns The methods of the `LoginScreen` and the notice; the email code alone when they cannot be read.
 */
export async function signInMethodsAt(fetch: PlatformFetch): Promise<ISignInOffer> {
  return fetch(SIGN_IN_METHODS_PATH, { headers: { accept: JSON_API } }).then(
    async (response) => {
      const document: ISignInMethodsDocument = await response.json();
      return { methods: authMethodsOf(document), privacyNoticeUrls: privacyNoticeUrlsOf(document) };
    },
    () => ({ methods: SIGN_IN_METHODS }),
  );
}
