import { CUSTOMER_SERVICE_SLUG } from "../constants/CUSTOMER_SERVICE_SLUG.ts";
import type { ICustomerServiceDraft } from "../interfaces/ICustomerServiceDraft.ts";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { isServiceUrl } from "./isServiceUrl.ts";

/**
 * What the form of a customer service shows before it sends anything: a
 * slug of the wrong form (when `isNew`), a URL that is no `https` URL, a
 * missing certificate authority. The platform checks the rest.
 *
 * @param draft The form as typed.
 * @param isNew Whether the service is registered, so its slug is checked.
 * @param t The texts of the registry screens.
 * @returns The errors by field; empty when the form may be sent.
 */
export function draftErrorsOf(
  draft: ICustomerServiceDraft,
  isNew: boolean,
  t: IRegistryTranslate,
): ICustomerServiceFieldErrors {
  return {
    ...(isNew && !CUSTOMER_SERVICE_SLUG.test(draft.slug.trim()) ? { slug: t("slugInvalid") } : {}),
    ...(isServiceUrl(draft.url.trim()) ? {} : { url: t("urlInvalid") }),
    ...(draft.certificateAuthority.trim() === ""
      ? { certificateAuthority: t("certificateAuthorityMissing") }
      : {}),
  };
}
