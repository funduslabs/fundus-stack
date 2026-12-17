/** One option of a `ChoiceControl`. */
export interface IChoice {
  /** The value the option stands for. */
  readonly value: string;
  /** Its label. */
  readonly label: string;
  /** The language of the label, when it differs from the page's (`Deutsch` on an English page). */
  readonly lang?: string;
}
