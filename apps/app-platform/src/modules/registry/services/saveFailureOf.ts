import { FundusError } from "@fundusstack/platform-sdk/core";
import { errorText } from "../../../services/errorText.ts";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { fieldErrorsOf } from "./fieldErrorsOf.ts";

/**
 * What the settings of a customer service show after a refused change: the
 * fields the platform points at, else that someone changed the service
 * meanwhile (`412`), else what the platform answered.
 *
 * @param error What the platform answered.
 * @param t The texts of the registry screens.
 * @param i18n The texts of the host.
 * @returns The field errors, or the failure as text.
 */
export function saveFailureOf(
  error: Error,
  t: IRegistryTranslate,
  i18n: IHostI18n,
): { readonly fields?: ICustomerServiceFieldErrors; readonly failure?: string } {
  const fields = fieldErrorsOf(error, t);
  if (fields !== undefined) return { fields };
  const stale = error instanceof FundusError && error.code === "precondition_failed";
  return { failure: stale ? t("stale") : errorText(i18n, error) };
}
