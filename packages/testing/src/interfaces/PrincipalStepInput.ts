import type { FakePrincipalType } from "../fakePlatform/interfaces/FakePrincipalType.ts";

/**
 * A user or service account a step creates.
 */
export interface PrincipalStepInput {
  /** Its name in the scenario. */
  readonly name: string;
  /** The name of its organisation. */
  readonly organization: string;
  /** User or service account. */
  readonly type: FakePrincipalType;
}
