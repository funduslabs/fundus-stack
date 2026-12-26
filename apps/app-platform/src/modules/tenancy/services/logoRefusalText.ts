import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { errorText } from "../../../services/errorText.ts";
import type { ITenancyTranslate } from "../interfaces/ITenancyTranslate.ts";

/**
 * Why the platform did not take a logo. The limit of 10 files in 10 minutes
 * has a text of its own, because the general one speaks of a short wait.
 *
 * @param i18n The host's texts.
 * @param t The settings' texts.
 * @param error The error.
 * @returns The text.
 */
export function logoRefusalText(i18n: IHostI18n, t: ITenancyTranslate, error: unknown): string {
  const isLimit = error instanceof FundusError && error.code === "rate_limited";
  return isLimit ? t("logoLimit") : errorText(i18n, error);
}
