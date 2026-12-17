import type { User } from "../../../interfaces/User.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * An invitation to accept on the tenant host.
 */
export interface AcceptInvitationInput {
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
  /** Accepts the token inside the caller's tenant transaction: the new user, or `undefined` for a token that is not valid; directory's `acceptInvitationToken`. */
  readonly acceptInvitationToken: (
    context: RequestContext,
    input: { readonly transaction: TenantTransaction; readonly token: string; readonly displayName: string },
  ) => Promise<User | undefined>;
}
