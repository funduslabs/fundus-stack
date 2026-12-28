import { Highlight, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IRoleNameProps } from "../interfaces/IRoleNameProps.ts";
import { BuiltInRoleLock } from "./BuiltInRoleLock.tsx";

/**
 * The name of a role, linking to it, with a lock when it is built in, and
 * its description below; each on one line, cut off when it is too long.
 *
 * @param props The role and the searched text.
 * @returns The content of the cell.
 */
export function RoleName({ role, search }: IRoleNameProps): JSX.Element {
  const title = (
    <span className="flex items-center gap-1.5">
      <Link asChild className="min-w-0 truncate">
        <RouterLink to={`/organization/roles/${encodeURIComponent(role.id)}`}>
          <Highlight text={role.name ?? role.id} search={search} />
        </RouterLink>
      </Link>
      {role.builtIn != null && <BuiltInRoleLock />}
    </span>
  );
  const description = role.description && <Highlight text={role.description} search={search} />;
  return <TableCellText shouldTruncate title={title} description={description} />;
}
