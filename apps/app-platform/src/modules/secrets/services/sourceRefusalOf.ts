import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ISecretsTranslate } from "../interfaces/ISecretsTranslate.ts";
import type { ISourceFieldErrors } from "../interfaces/ISourceFieldErrors.ts";

/**
 * The fields the platform refused: a slug that is taken, a URL it does not
 * accept or whose source speaks no version of the contract it knows.
 *
 * @param error The error of the change.
 * @param t The texts of the secret pages.
 * @returns The errors by field; `undefined` when the error points at none.
 */
export function sourceRefusalOf(error: unknown, t: ISecretsTranslate): ISourceFieldErrors | undefined {
  if (!(error instanceof FundusError)) return undefined;
  if (error.code === "slug_taken") return { slug: t("sourceSlugTaken") };
  if (error.code !== "validation_failed") return undefined;
  const text = JSON.stringify(error.details ?? null);
  if (text.includes('"/data/attributes/url"')) return { url: t("sourceUrlRefused") };
  if (text.includes('"/data/attributes/configurationUrl"'))
    return { configurationUrl: t("sourceConfigurationUrlInvalid") };
  return undefined;
}
