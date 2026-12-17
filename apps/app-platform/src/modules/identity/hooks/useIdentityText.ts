import { useMemo } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IIdentityTranslate } from "../interfaces/IIdentityTranslate.ts";
import { createIdentityTranslate } from "../services/createIdentityTranslate.ts";

/**
 * The texts of the identity screens in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useIdentityText(): IIdentityTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createIdentityTranslate(language), [language]);
}
