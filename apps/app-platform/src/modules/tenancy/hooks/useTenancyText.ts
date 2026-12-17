import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITenancyTranslate } from "../interfaces/ITenancyTranslate.ts";
import { createTenancyTranslate } from "../services/createTenancyTranslate.ts";

/**
 * The texts of the organisation's settings in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The settings' `t`.
 */
export function useTenancyText(): ITenancyTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createTenancyTranslate(language), [language]);
}
