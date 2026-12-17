import { useState } from "react";

/**
 * The last path the user was on outside the organization's area, `/` if
 * none: where the sidebar's back link leads. Kept while the shell stays
 * mounted.
 *
 * @param pathname The path of the current page.
 * @param isOrganization Whether the current page is in the organization's area.
 * @returns The path.
 */
export function useLastPathOutsideOrganization(pathname: string, isOrganization: boolean): string {
  const [last, setLast] = useState(isOrganization ? "/" : pathname);
  // Updated while rendering, so the link is right on the first page inside the organization.
  if (!isOrganization && last !== pathname) setLast(pathname);
  return last;
}
