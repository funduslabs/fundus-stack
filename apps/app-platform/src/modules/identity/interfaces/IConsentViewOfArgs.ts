import type { IAuthorizationRead } from "./IAuthorizationRead.ts";
import type { IConsentDecision } from "./IConsentDecision.ts";

/** What decides what the consent screen shows. */
export interface IConsentViewOfArgs {
  /** The `authorization` parameter of the address. */
  readonly authorizationId: string | null;
  /** The read of the authorization. */
  readonly read: IAuthorizationRead;
  /** The user's answer. */
  readonly decision: Pick<IConsentDecision, "isLeaving" | "failure">;
}
