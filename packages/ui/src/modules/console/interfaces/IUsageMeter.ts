import type { IConsoleTextKey } from "./IConsoleTextKey.ts";

/** A usage meter on the server page of the example console. */
export interface IUsageMeter {
  /** Key of the meter's label. */
  readonly labelKey: IConsoleTextKey;
  /** The used amount. */
  readonly value: number;
  /** The available amount. */
  readonly max: number;
  /** Unit shown after the value instead of the maximum, such as `%`. */
  readonly unit?: string;
}
