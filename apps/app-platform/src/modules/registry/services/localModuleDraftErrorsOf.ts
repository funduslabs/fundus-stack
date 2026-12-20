import { isLocalModuleUrl } from "../../../services/isLocalModuleUrl.ts";
import type { ILocalModuleDraft } from "../interfaces/ILocalModuleDraft.ts";
import type { ILocalModuleDraftErrors } from "../interfaces/ILocalModuleDraftErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";

/** A module slug, as the platform checks it. */
const SLUG = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/u;

/**
 * What is wrong with the form before it is sent: a slug that is not a
 * module slug, and an address whose host is not exactly `localhost` or
 * `127.0.0.1`, that has no port, or that has more than an origin.
 *
 * @param draft The form.
 * @param t The texts of the registry screens.
 * @returns The errors by field; empty when it can be saved.
 */
export function localModuleDraftErrorsOf(
  draft: ILocalModuleDraft,
  t: IRegistryTranslate,
): ILocalModuleDraftErrors {
  const slug = draft.slug.trim();
  return {
    ...(SLUG.test(slug) && slug.length <= 63 ? {} : { slug: t("localModulesSlugInvalid") }),
    ...(isLocalModuleUrl(draft.url) ? {} : { url: t("localModulesUrlInvalid") }),
  };
}
