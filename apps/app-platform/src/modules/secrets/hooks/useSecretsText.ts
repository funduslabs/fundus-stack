import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ISecretsTranslate } from "../interfaces/ISecretsTranslate.ts";
import { createSecretsTranslate } from "../services/createSecretsTranslate.ts";

/**
 * The texts of the secret pages in the language of the console; a component
 * that uses them renders again in a new language at once.
 *
 * @returns The pages' `t`.
 */
export function useSecretsText(): ISecretsTranslate {
  const { language } = useHost().i18n;
  return useMemo(() => createSecretsTranslate(language), [language]);
}
