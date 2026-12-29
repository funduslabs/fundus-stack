import { Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IInheritedRolesFieldProps } from "../interfaces/IInheritedRolesFieldProps.ts";
import { InheritedRolesContent } from "./InheritedRolesContent.tsx";

/**
 * The roles a team inherits from its chosen parent, to read only, for holders of `platform.view_access`.
 *
 * @param props The chosen parent and where the field stands.
 * @returns The field, or nothing for a top-level team or another viewer.
 */
export function InheritedRolesField({
  parentId,
  isNested = false,
}: IInheritedRolesFieldProps): JSX.Element | null {
  const t = useDirectoryText();
  const canView = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  if (!canView || parentId === undefined) return null;
  const label = t.fixed("teamsInheritedRoles");
  return (
    <Field
      label={isNested ? <span className="text-sm font-normal text-fg-muted">{label}</span> : label}
      className={isNested ? "gap-1" : ""}
    >
      <InheritedRolesContent parentId={parentId} />
    </Field>
  );
}
