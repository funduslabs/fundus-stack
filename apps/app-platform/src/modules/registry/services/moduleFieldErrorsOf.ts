import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ICustomerModuleFieldErrors } from "../interfaces/ICustomerModuleFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { hasModuleFieldErrors } from "./hasModuleFieldErrors.ts";
import { pointersOf } from "./pointersOf.ts";

/** The pointers of the platform's refusals, and the field and text each stands for. */
const FIELDS = [
  { pointer: "/data/attributes/slug", field: "slug", text: "slugInvalid" },
  { pointer: "/data/attributes/name", field: "name", text: "modulesNameMissing" },
  { pointer: "/data/attributes/url", field: "url", text: "modulesUrlRefused" },
] as const;

/**
 * The field errors of a refused registration or change of a customer
 * module: a taken slug (`409` `customer_module_slug_taken`), and a slug,
 * name or URL the platform points at (`400`, `422`); none when the error
 * points at no field.
 *
 * @param error What the platform answered.
 * @param t The texts of the registry screens.
 * @returns The errors by field, or `undefined`.
 */
export function moduleFieldErrorsOf(
  error: unknown,
  t: IRegistryTranslate,
): ICustomerModuleFieldErrors | undefined {
  if (!(error instanceof FundusError)) return undefined;
  if (error.code === "customer_module_slug_taken") return { slug: t("modulesSlugTaken") };
  const pointers = pointersOf(error.details);
  const errors: Record<string, string> = {};
  for (const { pointer, field, text } of FIELDS) if (pointers.includes(pointer)) errors[field] = t(text);
  return hasModuleFieldErrors(errors) ? errors : undefined;
}
