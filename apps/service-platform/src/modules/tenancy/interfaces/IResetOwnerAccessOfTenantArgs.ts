import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IActor, IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * A break-glass reset of a tenant owner's access, by an operator or a
 * server command.
 */
export interface IResetOwnerAccessOfTenantArgs {
  /** The tenant. */
  readonly tenant: ITenant;
  /** Address of the owner, or of the new owner to invite. */
  readonly email: string;
  /** `actor` of the events: the operator, or `system` for a server command. */
  readonly actor: IActor;
  /** Takes the owner back to signing in with an email code alone, inside the transaction, and returns the ids of the deleted authenticator apps; identity's `resetUserCredentials`. */
  readonly resetUserCredentials: (
    context: IWorkContext,
    input: {
      readonly transaction: ITenantTransaction;
      readonly userId: string;
      readonly reason: string;
      readonly actor: IActor;
    },
  ) => Promise<IResult<readonly string[], IRequestError>>;
  /** The mails of the change, opened before its transaction; the owner invitation is queued in it. */
  readonly mails: IMailBatch;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
}
