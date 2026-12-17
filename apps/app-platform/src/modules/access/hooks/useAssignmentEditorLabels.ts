import { useHost } from "../../../hooks/useHost.ts";
import type { IAssignmentEditorLabels } from "../interfaces/IAssignmentEditorLabels.ts";
import { useAccessText } from "./useAccessText.ts";
import { EDITOR_TEXTS } from "../constants/EDITOR_TEXTS.ts";

/**
 * The texts of an `AssignmentEditor` of roles or of permissions, in the page's language.
 *
 * @param kind Whether the editor lists roles or permissions.
 * @returns The texts.
 */
export function useAssignmentEditorLabels(kind: "role" | "permission"): IAssignmentEditorLabels {
  const { i18n } = useHost();
  const t = useAccessText();
  return {
    title: t(EDITOR_TEXTS[kind].title),
    name: t("editorName"),
    empty: t(EDITOR_TEXTS[kind].empty),
    add: t("editorAdd"),
    select: t(EDITOR_TEXTS[kind].select),
    placeholder: t(EDITOR_TEXTS[kind].placeholder),
    search: i18n.t("common.search"),
    noResults: i18n.t("common.noResults"),
    getRemoveLabel: (name) => t("editorRemove", { name }),
  };
}
