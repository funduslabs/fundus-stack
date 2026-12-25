import { useQuery } from "@tanstack/react-query";
import type { ISignInApi } from "../interfaces/ISignInApi.ts";
import type { ISignInOffer } from "../interfaces/ISignInOffer.ts";

/**
 * The address of the privacy notice, for a screen that does not offer the
 * sign-in methods it comes with.
 *
 * @param api The platform's sign-in API.
 * @returns The address by language; `undefined` until it is read and when there is none.
 */
export function usePrivacyNoticeUrls(api: ISignInApi): ISignInOffer["privacyNoticeUrls"] {
  const { data } = useQuery({
    queryKey: ["identity", "signIn", "methods"],
    queryFn: () => api.methods(),
  });
  return data?.privacyNoticeUrls;
}
