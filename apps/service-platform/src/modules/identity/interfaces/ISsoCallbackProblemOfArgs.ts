import type { ISignIn } from "./ISignIn.ts";
import type { ISsoCallbackQuery } from "./ISsoCallbackQuery.ts";

/**
 * A single sign-on taken by the `state` of a callback, and the rest of the callback.
 */
export interface ISsoCallbackProblemOfArgs {
  /** The sign-in as it was before it was taken. */
  readonly signIn: ISignIn;
  /** The query of the callback. */
  readonly query: ISsoCallbackQuery;
  /** The secret of the browser's interaction cookie, if it sent one. */
  readonly interactionSecret: string | undefined;
}
