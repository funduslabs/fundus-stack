import { RoleRowAssign } from "../components/RoleRowAssign.tsx";
import { RoleRowDelete } from "../components/RoleRowDelete.tsx";
import { RoleRowRename } from "../components/RoleRowRename.tsx";

/** The dialog of each action in the menu of a row of the roles. */
export const ROLE_ROW_DIALOGS = {
  assign: RoleRowAssign,
  rename: RoleRowRename,
  delete: RoleRowDelete,
} as const;
