import { FundusError } from "@fundusstack/platform-sdk/core";
import { invalidFieldsOf } from "../../../services/invalidFieldsOf.ts";
import type { IIdentityProviderDraft } from "../interfaces/IIdentityProviderDraft.ts";
import type { IIdentityProviderFieldErrors } from "../interfaces/IIdentityProviderFieldErrors.ts";
import type { IIdentityProvidersTranslate } from "../interfaces/IIdentityProvidersTranslate.ts";

/** The field of the form for each attribute of the API. */
const FIELDS = {
  name: "name",
  issuer: "issuer",
  clientId: "clientId",
  clientSecret: "clientSecret",
  scopes: "scopesText",
  emailDomains: "emailDomainsText",
} as const satisfies Readonly<Record<string, keyof IIdentityProviderDraft>>;

/**
 * The field errors of a refused provider: `409` `conflict` at the issuer
 * and client ID, a `422` at the fields its `source.pointer`s name. None
 * when the refusal points at no field.
 *
 * @param error What the platform answered.
 * @param t The texts of the identity-provider screens.
 * @returns The errors by field, or `undefined`.
 */
export function identityProviderRefusalOf(
  error: unknown,
  t: IIdentityProvidersTranslate,
): IIdentityProviderFieldErrors | undefined {
  if (error instanceof FundusError && error.status === 409 && error.code === "conflict")
    return { issuer: t("formConflict"), clientId: t("formConflict") };
  const fields = Object.entries(FIELDS)
    .filter(([attribute]) => invalidFieldsOf(error).has(attribute))
    .map(([, field]) => field);
  if (fields.length === 0) return undefined;
  return Object.fromEntries(fields.map((field) => [field, t("formRefused")]));
}
