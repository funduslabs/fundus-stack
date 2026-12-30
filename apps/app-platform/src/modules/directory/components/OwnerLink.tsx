import { Link, NavigationIcon } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { PRINCIPAL_PAGES } from "../../../constants/PRINCIPAL_PAGES.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import type { IOwnerLinkProps } from "../interfaces/IOwnerLinkProps.ts";
import { OwnUserMark } from "./OwnUserMark.tsx";

/**
 * The owner of something: the icon of users and the name, underlined under
 * the mouse, also in a table, where a click opens the user and not the row.
 *
 * @param props The owner and their name.
 * @returns The link to the user.
 */
export function OwnerLink({ ownerId, name }: IOwnerLinkProps): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <Link asChild className="group/owner inline-flex items-center gap-1.5 text-fg hover:no-underline">
        <RouterLink to={`${PRINCIPAL_PAGES.users}/${encodeURIComponent(ownerId)}`}>
          <NavigationIcon
            name={assigneeIconOf("users")}
            className="size-4 shrink-0 text-fg-muted transition-colors group-hover/owner:text-fg"
          />
          <span className="underline-offset-[3px] group-hover/owner:underline">{name}</span>
        </RouterLink>
      </Link>
      <OwnUserMark id={ownerId} />
    </span>
  );
}
