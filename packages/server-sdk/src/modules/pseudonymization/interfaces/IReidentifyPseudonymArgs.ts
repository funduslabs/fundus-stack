import type { IApprovalRequest } from "../../approvals/interfaces/IApprovalRequest.ts";
import type { IIdentifiedActor } from "@fundusstack/platform-sdk/core";
import type { ITenantWork } from "./ITenantWork.ts";

/** What `Pseudonymizer.reidentify` needs. */
export interface IReidentifyPseudonymArgs extends ITenantWork {
  /** The pseudonym to resolve. */
  readonly pseudonym: string;
  /**
   * The approved request, loaded by the product from its own tables:
   * subject `{ type: "pseudonym", id: <pseudonym> }`, policy `four_eyes`.
   */
  readonly approval: IApprovalRequest;
  /** Who asks now; must be the approval's requester. */
  readonly requester: IIdentifiedActor;
  /** The time of the check; default now. */
  readonly now?: Date;
}
