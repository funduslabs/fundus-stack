import { SOURCE_SLUG_PATTERN } from "../constants/SOURCE_SLUG_PATTERN.ts";
import type { ISecretsTranslate } from "../interfaces/ISecretsTranslate.ts";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";
import type { ISourceFieldErrors } from "../interfaces/ISourceFieldErrors.ts";
import { isHttpsUrl } from "./isHttpsUrl.ts";
import { sourceAttributesOf } from "./sourceAttributesOf.ts";

/**
 * What the form of a secret source can find wrong before it sends. An
 * installation for development may allow plain `http`, so the platform
 * judges the scheme of the URL.
 *
 * @param draft What the form holds.
 * @param t The texts of the secret pages.
 * @returns The errors by field; empty when the source can be sent.
 */
export function sourceDraftErrorsOf(draft: ISourceDraft, t: ISecretsTranslate): ISourceFieldErrors {
  const { name, url, configurationUrl } = sourceAttributesOf(draft);
  return {
    ...(name === "" && { name: t("sourceNameMissing") }),
    ...(!SOURCE_SLUG_PATTERN.test(draft.slug) && { slug: t("sourceSlugInvalid") }),
    ...(!URL.canParse(url) && { url: t("sourceUrlInvalid") }),
    ...(configurationUrl !== null &&
      !isHttpsUrl(configurationUrl) && { configurationUrl: t("sourceConfigurationUrlInvalid") }),
  };
}
