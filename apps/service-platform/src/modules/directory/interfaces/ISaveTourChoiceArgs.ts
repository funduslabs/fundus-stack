import type { ITourChoice } from "./ITourChoice.ts";

/** The answer of a user to store. */
export interface ISaveTourChoiceArgs {
  /** Id of the user. */
  readonly userId: string;
  /** The answer. */
  readonly choice: ITourChoice;
}
