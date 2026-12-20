import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IIdentityProvidersTranslate } from "../interfaces/IIdentityProvidersTranslate.ts";
import { createIdentityProvidersTranslate } from "../services/createIdentityProvidersTranslate.ts";

/**
 * The texts of the identity-provider screens in the language of the
 * console; a component that uses them renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useIdentityProvidersText(): IIdentityProvidersTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createIdentityProvidersTranslate(language), [language]);
}
