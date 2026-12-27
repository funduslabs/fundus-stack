import type { IConsoleTextKey } from "./IConsoleTextKey.ts";

/** A key figure on the overview page of the example console. */
export interface IStat {
  /** Key of the figure's label. */
  readonly labelKey: IConsoleTextKey;
  /** The figure. */
  readonly value: string;
  /** Change against the previous period. */
  readonly change: string;
  /** Tone of the change's badge. */
  readonly tone: "success" | "warning" | "neutral";
  /** Key of the hint below the figure. */
  readonly hintKey: IConsoleTextKey;
}
