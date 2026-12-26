import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { hasFieldErrors } from "./hasFieldErrors.ts";
import { pointersOf } from "./pointersOf.ts";

/** The pointers of the platform's refusals, and the field and text each stands for. */
const FIELDS = [
  { pointer: "/data/attributes/slug", field: "slug", text: "slugInvalid" },
  { pointer: "/data/attributes/url", field: "url", text: "urlRefused" },
  {
    pointer: "/data/attributes/certificateAuthority",
    field: "certificateAuthority",
    text: "certificateAuthorityRefused",
  },
] as const;

/**
 * The field errors of a refused registration or change: a taken slug
 * (`409` `customer_service_slug_taken`), and a slug, URL or certificate
 * authority the platform points at (`400`, `422`); none when the error
 * points at no field.
 *
 * @param error What the platform answered.
 * @param t The texts of the registry screens.
 * @returns The errors by field, or `undefined`.
 */
export function fieldErrorsOf(
  error: unknown,
  t: IRegistryTranslate,
): ICustomerServiceFieldErrors | undefined {
  if (!(error instanceof FundusError)) return undefined;
  if (error.code === "customer_service_slug_taken") return { slug: t("slugTaken") };
  const pointers = pointersOf(error.details);
  const errors: Record<string, string> = {};
  for (const { pointer, field, text } of FIELDS) if (pointers.includes(pointer)) errors[field] = t(text);
  return hasFieldErrors(errors) ? errors : undefined;
}
