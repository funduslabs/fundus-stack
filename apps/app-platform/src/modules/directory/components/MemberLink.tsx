import type { JSX } from "react";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import type { IPrincipalLinkProps } from "../../../interfaces/IPrincipalLinkProps.ts";
import { usePrincipalSelection } from "../hooks/usePrincipalSelection.ts";

/**
 * A member by name: a click opens them in the drawer of the page, a click for a new tab their own page.
 *
 * @param props The user or service account and its name.
 * @returns The link.
 */
export function MemberLink({ principal, name }: Omit<IPrincipalLinkProps, "onClick">): JSX.Element {
  const { handleClick } = usePrincipalSelection(principal);
  return <PrincipalLink principal={principal} name={name} onClick={handleClick} />;
}
