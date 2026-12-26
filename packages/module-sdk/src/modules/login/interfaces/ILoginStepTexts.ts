/** The heading of a step of the `LoginScreen`. */
export interface ILoginStepTexts {
  /** The title of the card. */
  readonly title: string;
  /** The text below the title, if the step has one. */
  readonly description?: string | undefined;
}
