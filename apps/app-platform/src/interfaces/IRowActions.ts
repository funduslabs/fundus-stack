import type { IRowAction } from "@fundusstack/module-sdk/components";
import type { IConfirmationState } from "./IConfirmationState.ts";

/** The menu of the rows of a table, and the question some of its actions ask first. */
export interface IRowActions<TRow> extends Pick<IConfirmationState, "confirmation" | "close"> {
  /** Lists the actions of a row; `undefined` for viewers who may not act, whose table has no menu. */
  readonly getRowActions: ((row: TRow) => readonly IRowAction[]) | undefined;
}
