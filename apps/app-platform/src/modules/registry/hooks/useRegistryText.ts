import { useMemo } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { createRegistryTranslate } from "../services/createRegistryTranslate.ts";

/**
 * The texts of the registry screens in the language of the console; a
 * component that uses them renders again in a new language at once.
 *
 * @returns The screens' `t`.
 */
export function useRegistryText(): IRegistryTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createRegistryTranslate(language), [language]);
}
