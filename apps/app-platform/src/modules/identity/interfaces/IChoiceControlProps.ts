import type { IChoice } from "./IChoice.ts";

/** Props of `ChoiceControl`. */
export interface IChoiceControlProps {
  /** What is chosen, e.g. "Theme". */
  readonly label: string;
  /** The chosen value. */
  readonly value: string;
  /** The options, in this order. */
  readonly choices: readonly IChoice[];
  /** Called with the value the user chose. */
  readonly onValueChange: (value: string) => void;
}
