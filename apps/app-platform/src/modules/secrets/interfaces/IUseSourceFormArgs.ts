import type { UseMutationResult } from "@tanstack/react-query";
import type { ISourceDraft } from "./ISourceDraft.ts";

/** Arguments of `useSourceForm`. */
export interface IUseSourceFormArgs<TResult> {
  /** What the form starts with. */
  readonly initial: ISourceDraft;
  /** Registers or changes the source. */
  readonly save: UseMutationResult<TResult, Error, ISourceDraft>;
  /** Called with the result once it is saved. */
  readonly onSaved: (result: TResult) => void;
  /** Called when the check of the form refuses what was entered. */
  readonly onRefused?: () => void;
}
