import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** Props of `PrincipalLink`. */
export interface IPrincipalLinkProps {
  /** The user, team or service account. */
  readonly principal: IPrincipalReference;
  /** Its name. */
  readonly name: string;
}
