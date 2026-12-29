import type { IRole } from "@fundusstack/platform-sdk";
import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import type { IRoleRowAction } from "../interfaces/IRoleRowAction.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * The actions of the rows of the roles, for holders of
 * `platform.manage_access`: every role but `member` can be given to
 * principals, and custom roles can be renamed and deleted.
 *
 * @param onChoose Called with the action chosen and its role.
 * @returns The function that lists the actions of a role; `undefined` for others, whose table has no menu.
 */
export function useRoleRowActions(
  onChoose: (action: IRoleRowAction) => void,
): ((role: IRole) => readonly IRowAction[]) | undefined {
  const t = useAccessText();
  const can = useCan();
  if (!can(PLATFORM_PERMISSIONS.manageAccess)) return undefined;
  return ({ id, name = id, builtIn }) => {
    const role = { id, name };
    const assign: IRowAction = {
      id: "assign",
      label: t.fixed("assigneesAssign"),
      icon: <UserPlus aria-hidden="true" />,
      onSelect: () => onChoose({ kind: "assign", role }),
    };
    if (builtIn != null) return builtIn === "member" ? [] : [assign];
    return [
      assign,
      {
        id: "rename",
        label: t.fixed("rolesEdit"),
        icon: <Pencil aria-hidden="true" />,
        onSelect: () => onChoose({ kind: "rename", role }),
      },
      {
        id: "delete",
        label: t.fixed("rolesDelete"),
        icon: <Trash2 aria-hidden="true" />,
        variant: "danger",
        onSelect: () => onChoose({ kind: "delete", role }),
      },
    ];
  };
}
