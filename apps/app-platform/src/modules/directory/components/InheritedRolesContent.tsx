import { Skeleton, TagList } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useInheritedRoles } from "../hooks/useInheritedRoles.ts";
import type { IInheritedRolesContentProps } from "../interfaces/IInheritedRolesContentProps.ts";

/**
 * The roles that reach a team from its parent and the teams above it, as tags to read only.
 *
 * @param props The chosen parent.
 * @returns The tags, or that they load or could not be read; never "none" for the latter.
 */
export function InheritedRolesContent({ parentId }: IInheritedRolesContentProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { roles, isLoading, error } = useInheritedRoles(parentId);
  if (error !== null) return <p className="text-sm font-medium text-danger-fg">{errorText(i18n, error)}</p>;
  if (isLoading) return <Skeleton className="h-9 w-full" />;
  return <TagList options={roles} emptyText={t("teamsInheritedRolesNone")} />;
}
