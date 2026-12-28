import { Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IPrincipalLinkProps } from "../interfaces/IPrincipalLinkProps.ts";
import { PRINCIPAL_PAGES } from "../constants/PRINCIPAL_PAGES.ts";

/**
 * A user, team or service account by name, linking to its page.
 *
 * @param props The principal, its name and what a click does first.
 * @returns The link.
 */
export function PrincipalLink({ principal, name, onClick }: IPrincipalLinkProps): JSX.Element {
  return (
    <Link asChild>
      <RouterLink
        onClick={onClick}
        to={`${PRINCIPAL_PAGES[principal.type]}/${encodeURIComponent(principal.id)}`}
      >
        {name}
      </RouterLink>
    </Link>
  );
}
