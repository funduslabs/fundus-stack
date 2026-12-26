import { Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IAccessNameProps } from "../interfaces/IAccessNameProps.ts";

/**
 * The name of a role or permission as a link to its page, with its second line.
 *
 * @param props The kind and the row.
 * @returns The cell's content.
 */
export function AccessName({ kind, row }: IAccessNameProps): JSX.Element {
  return (
    <span className="flex flex-col">
      <Link asChild className="font-medium">
        <RouterLink to={`/organization/${kind}/${encodeURIComponent(row.id)}`}>{row.name}</RouterLink>
      </Link>
      <span className="text-sm text-fg-muted">{row.detail}</span>
    </span>
  );
}
