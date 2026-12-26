import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * An invitation to accept on the tenant host.
 */
export interface IAcceptInvitationArgs {
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
  /** Accepts the token inside the caller's tenant transaction: the new user, `undefined` for a token that is not valid, or why it failed; directory's `acceptInvitationToken`. */
  readonly acceptInvitationToken: (
    context: IRequestContext,
    input: { readonly transaction: ITenantTransaction; readonly token: string; readonly displayName: string },
  ) => Promise<IResult<IUser | undefined, IRequestError>>;
}
