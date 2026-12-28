import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** Which user, team or service account is open in the drawer of the page. */
export interface IPrincipalSelection {
  /** The open one, if any. */
  readonly selected: IPrincipalReference | undefined;
  /** Opens the details of another one. */
  readonly select: (principal: IPrincipalReference) => void;
  /** Closes the drawer. */
  readonly close: () => void;
}
