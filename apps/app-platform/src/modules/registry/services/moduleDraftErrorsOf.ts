import { CUSTOMER_MODULE_SLUG } from "../constants/CUSTOMER_MODULE_SLUG.ts";
import type { ICustomerModuleDraft } from "../interfaces/ICustomerModuleDraft.ts";
import type { ICustomerModuleFieldErrors } from "../interfaces/ICustomerModuleFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { isServiceUrl } from "./isServiceUrl.ts";

/**
 * What the form of a customer module shows before it sends anything: a slug
 * of the wrong form (when `isNew`), a missing name, a URL that is no `https`
 * URL. The platform checks the rest.
 *
 * @param draft The form as typed.
 * @param isNew Whether the module is registered, so its slug is checked.
 * @param t The texts of the registry screens.
 * @returns The errors by field; empty when the form may be sent.
 */
export function moduleDraftErrorsOf(
  draft: ICustomerModuleDraft,
  isNew: boolean,
  t: IRegistryTranslate,
): ICustomerModuleFieldErrors {
  return {
    ...(isNew && !CUSTOMER_MODULE_SLUG.test(draft.slug.trim()) ? { slug: t("slugInvalid") } : {}),
    ...(draft.name.trim() === "" ? { name: t("modulesNameMissing") } : {}),
    ...(isServiceUrl(draft.url.trim()) ? {} : { url: t("urlInvalid") }),
  };
}
