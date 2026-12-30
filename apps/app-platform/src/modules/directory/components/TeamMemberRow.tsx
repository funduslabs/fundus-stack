import { cn, Highlight, Link, RowContextMenu, RowMenu } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { type JSX, useState } from "react";
import { PRINCIPAL_PAGES } from "../../../constants/PRINCIPAL_PAGES.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import { DEACTIVATED_ROW_CLASSES } from "../constants/DEACTIVATED_ROW_CLASSES.ts";
import { SYNCED_ROW_CLASSES } from "../constants/SYNCED_ROW_CLASSES.ts";
import { TEAM_ROW_CLASSES } from "../constants/TEAM_ROW_CLASSES.ts";
import { useMemberRowDrag } from "../hooks/useMemberRowDrag.ts";
import { usePrincipalSelection } from "../hooks/usePrincipalSelection.ts";
import type { ITeamMemberRowProps } from "../interfaces/ITeamMemberRowProps.ts";
import { OwnUserMark } from "./OwnUserMark.tsx";
import { RowGrip } from "./RowGrip.tsx";
import { SyncedUserIcon } from "./SyncedUserIcon.tsx";
import { TeamMemberTags } from "./TeamMemberTags.tsx";
import { UserStatusBadge } from "./UserStatusBadge.tsx";

/**
 * A member in the tree of teams: a click opens their details in the drawer of the page, the menu or a right click offers the actions.
 * In a `TeamDragArea` it can be dragged onto other teams.
 *
 * @param props The member, their name and email, whether they are synced or deactivated, their team, the search to mark and the actions.
 * @returns The row.
 */
export function TeamMemberRow(props: ITeamMemberRowProps): JSX.Element {
  const { member, team, name, email, isManaged, isDeactivated, search, actions } = props;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const drag = useMemberRowDrag({ member, name, team });
  const { isSelected } = usePrincipalSelection(member);
  return (
    <RowContextMenu actions={actions} onOpenChange={setIsMenuOpen}>
      <div
        {...drag.rowProps}
        className={cn(TEAM_ROW_CLASSES, "group/row min-h-9.5 py-0.5", {
          [SYNCED_ROW_CLASSES]: isManaged,
          [DEACTIVATED_ROW_CLASSES]: isDeactivated,
          "bg-hover": isMenuOpen,
          "border-accent bg-selected": isSelected,
          "opacity-50": drag.isDragged,
        })}
      >
        <RowGrip icon={assigneeIconOf(member.type)} isDraggable={drag.isDraggable} />
        <TeamMemberLink {...props} />
        <OwnUserMark id={member.id} />
        {isManaged && <SyncedUserIcon />}
        {email !== undefined && (
          <span className="min-w-0 shrink-9999 truncate text-sm text-fg-muted">
            <Highlight text={email} search={search} />
          </span>
        )}
        {isDeactivated && <UserStatusBadge status="deactivated" />}
        <span className="ms-auto flex shrink-0 items-center gap-2">
          {member.access !== undefined && <TeamMemberTags access={member.access} />}
          <RowMenu label={name} actions={actions} onOpenChange={setIsMenuOpen} className="relative z-1" />
        </span>
      </div>
    </RowContextMenu>
  );
}

/** The name of the member; the link covers the row. */
function TeamMemberLink(props: ITeamMemberRowProps): JSX.Element {
  const { member, name, search } = props;
  const { isSelected, handleClick } = usePrincipalSelection(member);
  return (
    <Link
      asChild
      className="min-w-0 truncate text-fg after:absolute after:inset-0 after:rounded-md hover:no-underline"
    >
      <RouterLink
        draggable={false}
        aria-current={isSelected || undefined}
        onClick={handleClick}
        to={`${PRINCIPAL_PAGES[member.type]}/${encodeURIComponent(member.id)}`}
      >
        <Highlight text={name} search={search} />
      </RouterLink>
    </Link>
  );
}
