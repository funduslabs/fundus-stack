import type { IProvisionUser } from "./IProvisionUser.ts";
import type { ISsoCallbackQuery } from "./ISsoCallbackQuery.ts";

/**
 * The browser's return from an identity provider.
 */
export interface ICompleteSsoSignInArgs {
  /** The query of the callback. */
  readonly query: ISsoCallbackQuery;
  /** The secret of the browser's interaction cookie, if it sent one. */
  readonly interactionSecret: string | undefined;
  /** Creates an unknown user (directory's `provisionUser`). */
  readonly provisionUser: IProvisionUser;
}
