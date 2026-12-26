import type { IFakePrincipalType } from "./IFakePrincipalType.ts";

/**
 * A user or service account a step creates.
 */
export interface IPrincipalStep {
  /** Its name in the scenario. */
  readonly name: string;
  /** The name of its organisation. */
  readonly organization: string;
  /** User or service account. */
  readonly type: IFakePrincipalType;
}
