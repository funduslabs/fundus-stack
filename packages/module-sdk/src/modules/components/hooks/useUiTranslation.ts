import { useContext, useMemo } from "react";
import type { IUiTranslate } from "../interfaces/IUiTranslate.ts";
import { UiTranslationContext } from "../providers/UiTranslationContext.ts";
import { createUiTranslate } from "../services/createUiTranslate.ts";

/**
 * The UI kit's `t` in the language of the nearest `UiTranslationProvider`,
 * or in English without one.
 *
 * @returns A function that returns a text of the kit by its key.
 */
export function useUiTranslation(): IUiTranslate {
  const translate = useContext(UiTranslationContext);
  return useMemo(() => translate ?? createUiTranslate("en"), [translate]);
}
