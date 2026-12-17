import type { IPrincipalReference } from "./IPrincipalReference.ts";

/** Props of `PrincipalLink`. */
export interface IPrincipalLinkProps {
  /** The user, team or service account. */
  readonly principal: IPrincipalReference;
  /** Its name. */
  readonly name: string;
}
