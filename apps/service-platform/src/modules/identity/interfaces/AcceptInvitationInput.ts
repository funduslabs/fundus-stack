import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { User } from "../../../interfaces/User.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";

/**
 * An invitation to accept on the tenant host.
 */
export interface AcceptInvitationInput {
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
  /** Accepts the token inside the caller's tenant transaction: the new user, `undefined` for a token that is not valid, or why it failed; directory's `acceptInvitationToken`. */
  readonly acceptInvitationToken: (
    context: RequestContext,
    input: { readonly transaction: TenantTransaction; readonly token: string; readonly displayName: string },
  ) => Promise<IResult<User | undefined, IRequestError>>;
}
