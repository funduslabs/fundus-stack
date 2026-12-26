import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * The tenant whose open owner invitation gets a new link, and who asks.
 */
export interface IReissueOwnerInvitationOfTenantArgs {
  /** The tenant, whose name and host the invitation mail names. */
  readonly tenant: ITenant;
  /** The `actor` of the event. */
  readonly actor: IActor;
  /** The mails of the change, opened before its transaction; the owner invitation is queued in it. */
  readonly mails: IMailBatch;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
}
