import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { PRINCIPAL_PAGES } from "../constants/PRINCIPAL_PAGES.ts";

/**
 * Opens the page of a user, team or service account, for the rows of a table that lists them.
 *
 * @returns The function that opens the page of a principal.
 */
export function useOpenPrincipal(): (principal: IPrincipalReference) => void {
  const navigate = useNavigate();
  return (principal) => {
    void navigate({ to: `${PRINCIPAL_PAGES[principal.type]}/${encodeURIComponent(principal.id)}` });
  };
}
