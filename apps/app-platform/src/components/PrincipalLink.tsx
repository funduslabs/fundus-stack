import { Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IPrincipalLinkProps } from "../interfaces/IPrincipalLinkProps.ts";
import { PRINCIPAL_PAGES } from "../constants/PRINCIPAL_PAGES.ts";

/**
 * A user, team or service account by name, linking to its page.
 *
 * @param props The principal and its name.
 * @returns The link.
 */
export function PrincipalLink({ principal, name }: IPrincipalLinkProps): JSX.Element {
  return (
    <Link asChild>
      <RouterLink to={`${PRINCIPAL_PAGES[principal.type]}/${encodeURIComponent(principal.id)}`}>
        {name}
      </RouterLink>
    </Link>
  );
}
