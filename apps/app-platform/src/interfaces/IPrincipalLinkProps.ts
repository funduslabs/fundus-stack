import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { MouseEventHandler } from "react";

/** Props of `PrincipalLink`. */
export interface IPrincipalLinkProps {
  /** The user, team or service account. */
  readonly principal: IPrincipalReference;
  /** Its name. */
  readonly name: string;
  /** Called on a click; prevent its default to do something else than open the page. */
  readonly onClick?: MouseEventHandler<HTMLAnchorElement> | undefined;
}
