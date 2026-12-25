import type { ISignInMethodsDocument } from "../interfaces/ISignInMethodsDocument.ts";
import type { ISignInOffer } from "../interfaces/ISignInOffer.ts";
import { isRecord } from "./isRecord.ts";

/**
 * The address of the privacy notice of `GET /auth/sign-in-methods`.
 *
 * @param document The platform's answer.
 * @returns The address by language; `undefined` when the answer names none.
 */
export function privacyNoticeUrlsOf(document: ISignInMethodsDocument): ISignInOffer["privacyNoticeUrls"] {
  const urls = document.data?.attributes?.privacyNoticeUrls;
  return isRecord(urls) && typeof urls.en === "string" && typeof urls.de === "string"
    ? { en: urls.en, de: urls.de }
    : undefined;
}
