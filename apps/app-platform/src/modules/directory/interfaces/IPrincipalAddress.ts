import type { IPrincipalReference } from "@fundusstack/module-sdk/components";

/** The user, team or service account whose details the address of a page opens. */
export interface IPrincipalAddress {
  /** The principal, if the address names one. */
  readonly principal: IPrincipalReference | undefined;
  /** Puts a principal into the address, in place of the one before. */
  readonly open: (principal: IPrincipalReference) => void;
  /** Puts a principal chosen in the drawer into the address, as a step from the one before. */
  readonly openNext: (principal: IPrincipalReference) => void;
  /** Goes back to the one the open one was chosen from; `undefined` when it was chosen from the page. */
  readonly goBack: (() => void) | undefined;
  /** Takes the principal out of the address. */
  readonly close: () => void;
}
