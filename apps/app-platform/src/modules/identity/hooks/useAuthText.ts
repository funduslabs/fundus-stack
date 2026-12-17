import type { Language } from "@fundusstack/module-sdk";
import { useMemo } from "react";
import type { IIdentityTranslate } from "../interfaces/IIdentityTranslate.ts";
import { createIdentityTranslate } from "../services/createIdentityTranslate.ts";

/**
 * The texts of the identity screens without the console (sign-in, consent,
 * invitation), which have no host to read the language from.
 *
 * @param language The language of the screen.
 * @returns The screens' `t`.
 */
export function useAuthText(language: Language): IIdentityTranslate {
  return useMemo(() => createIdentityTranslate(language), [language]);
}
