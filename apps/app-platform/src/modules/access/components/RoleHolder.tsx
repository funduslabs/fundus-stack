import type { JSX } from "react";
import { PanelEntry } from "../../../components/PanelEntry.tsx";
import { PRINCIPAL_PAGES } from "../../../constants/PRINCIPAL_PAGES.ts";
import type { IRoleHolderProps } from "../interfaces/IRoleHolderProps.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import { AssigneeReach } from "./AssigneeReach.tsx";

/**
 * Who holds a role, as an entry with the icon of their kind that opens their page; a team with whom of it the role reaches.
 *
 * @param props The assignee and their name.
 * @returns The entry.
 */
export function RoleHolder({ assignee, name }: IRoleHolderProps): JSX.Element {
  return (
    <PanelEntry
      to={`${PRINCIPAL_PAGES[assignee.type]}/${encodeURIComponent(assignee.id)}`}
      icon={assigneeIconOf(assignee.type)}
      name={name}
      hint={<AssigneeReach assignee={assignee} />}
    />
  );
}
