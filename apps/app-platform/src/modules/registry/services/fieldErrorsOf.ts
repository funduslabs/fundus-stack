import { FundusError } from "@fundusstack/core";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { hasFieldErrors } from "./hasFieldErrors.ts";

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

/**
 * The `source.pointer` of every error of an answer.
 *
 * @param details The details of the `FundusError`.
 * @returns The pointers.
 */
function pointersOf(details: unknown): string[] {
  if (typeof details !== "object" || details === null || !("errors" in details)) return [];
  const { errors } = details;
  if (!Array.isArray(errors)) return [];
  return errors.flatMap((entry: unknown) => {
    if (typeof entry !== "object" || entry === null || !("source" in entry)) return [];
    const { source } = entry;
    if (typeof source !== "object" || source === null || !("pointer" in source)) return [];
    return typeof source.pointer === "string" ? [source.pointer] : [];
  });
}
