import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";

/**
 * What a form of a customer module shows for a refusal at no field: that
 * someone changed the module meanwhile (`412`), else what the platform answered.
 *
 * @param error What the platform answered.
 * @param t The texts of the registry screens.
 * @param i18n The texts of the host.
 * @returns The failure as text.
 */
export function moduleFailureOf(error: Error, t: IRegistryTranslate, i18n: IHostI18n): string {
  const stale = error instanceof FundusError && error.code === "precondition_failed";
  return stale ? t("modulesStale") : errorText(i18n, error);
}
