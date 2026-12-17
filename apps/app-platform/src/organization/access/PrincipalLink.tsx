import { Link } from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";

/** The page of each kind of principal. */
const PAGES: Record<IPrincipalReference["type"], string> = {
  users: "/organization/users",
  teams: "/organization/teams",
  "service-accounts": "/organization/service-accounts",
};

/** A user, team or service account by name, linking to its page. */
export function PrincipalLink({ principal, name }: { principal: IPrincipalReference; name: string }) {
  return (
    <Link asChild>
      <RouterLink to={`${PAGES[principal.type]}/${encodeURIComponent(principal.id)}`}>{name}</RouterLink>
    </Link>
  );
}
