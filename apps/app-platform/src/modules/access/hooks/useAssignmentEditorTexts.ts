import type { IAssignmentEditorTexts } from "../interfaces/IAssignmentEditorTexts.ts";
import { useAccessText } from "./useAccessText.ts";
import { EDITOR_TEXTS } from "../constants/EDITOR_TEXTS.ts";

/**
 * The texts of an `AssignmentEditor` of roles or of permissions, in the page's language.
 *
 * @param kind Whether the editor lists roles or permissions.
 * @returns The texts.
 */
export function useAssignmentEditorTexts(kind: "role" | "permission"): IAssignmentEditorTexts {
  const t = useAccessText();
  return {
    title: t(EDITOR_TEXTS[kind].title),
    empty: t(EDITOR_TEXTS[kind].empty),
    pickerLabel: t(EDITOR_TEXTS[kind].select),
    pickerPlaceholder: t(EDITOR_TEXTS[kind].placeholder),
  };
}
