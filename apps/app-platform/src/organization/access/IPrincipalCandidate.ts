import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";

/** A principal the picker lists. */
export interface IPrincipalCandidate extends IPrincipalReference {
  /** Its name. */
  readonly name: string;
  /** What else the picker shows of it: an email address or a description. */
  readonly detail: string;
}
