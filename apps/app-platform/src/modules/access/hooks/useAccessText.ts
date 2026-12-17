import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IAccessTranslate } from "../interfaces/IAccessTranslate.ts";
import { createAccessTranslate } from "../services/createAccessTranslate.ts";

/**
 * The texts of the access screens (roles, permissions and assignments) in
 * the language of the console; a component that uses them renders again in
 * a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useAccessText(): IAccessTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createAccessTranslate(language), [language]);
}
