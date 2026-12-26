import type { IAuthMethod } from "@fundusstack/module-sdk/components";
import { SIGN_IN_METHODS } from "../constants/SIGN_IN_METHODS.ts";
import type { ISignInMethodsDocument } from "../interfaces/ISignInMethodsDocument.ts";
import { isRecord } from "./isRecord.ts";

/**
 * The methods the `LoginScreen` offers for `GET /auth/sign-in-methods`: a
 * button per identity provider in the platform's order, then the email
 * code, for break-glass accounts only while single sign-on is enforced.
 *
 * @param document The platform's answer.
 * @returns The methods; the email code alone if the answer names none.
 */
export function authMethodsOf(document: ISignInMethodsDocument): readonly IAuthMethod[] {
  const attributes = document.data?.attributes ?? {};
  const providers = Array.isArray(attributes.identityProviders) ? attributes.identityProviders : [];
  const methods: IAuthMethod[] = providers.flatMap((provider: unknown) =>
    isRecord(provider) && typeof provider.id === "string" && typeof provider.name === "string"
      ? [{ type: "oidc" as const, id: provider.id, label: provider.name }]
      : [],
  );
  if (attributes.isEmailCodeAvailable !== false) {
    methods.push({
      type: "email-code",
      isBreakGlassOnly: attributes.isSsoEnforced === true && methods.length > 0,
    });
  }
  return methods.length === 0 ? SIGN_IN_METHODS : methods;
}
