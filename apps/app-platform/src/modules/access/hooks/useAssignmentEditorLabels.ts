import { useHost } from "../../../hooks/useHost.ts";
import type { IAssignmentEditorLabels } from "../interfaces/IAssignmentEditorLabels.ts";

/**
 * The texts of an `AssignmentEditor` of roles or of permissions, in the page's language.
 *
 * @param kind Whether the editor lists roles or permissions.
 * @returns The texts.
 */
export function useAssignmentEditorLabels(kind: "role" | "permission"): IAssignmentEditorLabels {
  const { i18n } = useHost();
  return {
    title: i18n.t(kind === "role" ? "access.roles" : "access.permissions"),
    name: i18n.t("access.name"),
    empty: i18n.t(`access.${kind}Empty`),
    add: i18n.t("access.add"),
    select: i18n.t(`access.${kind}Select`),
    placeholder: i18n.t(`access.${kind}Placeholder`),
    search: i18n.t("common.search"),
    noResults: i18n.t("common.noResults"),
    getRemoveLabel: (name) => i18n.t("access.remove", { name }),
  };
}
