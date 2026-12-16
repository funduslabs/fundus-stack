import { useMemo } from "react";
import type { IDevHostTranslate } from "../interfaces/IDevHostTranslate.ts";
import { createDevHostTranslate } from "../services/createDevHostTranslate.ts";
import { useLanguage } from "./useLanguage.ts";

/**
 * The development host's `t` in the language of its test user; the
 * component renders again when the language changes.
 *
 * @returns A function that returns a text of the development host by its key.
 */
export function useDevHostText(): IDevHostTranslate {
  const language = useLanguage();
  return useMemo(() => createDevHostTranslate(language), [language]);
}
