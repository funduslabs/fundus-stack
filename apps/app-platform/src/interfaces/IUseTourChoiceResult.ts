import type { ITourChoice } from "./ITourChoice.ts";
import type { ITourChoiceState } from "./ITourChoiceState.ts";

/** What the platform knows about the user and tours, and how to answer. */
export interface IUseTourChoiceResult {
  /** The state; `undefined` while nothing is known, and then nobody is asked. */
  readonly state: ITourChoiceState | undefined;
  /** Stores the answer; the page goes on at once, also when it cannot be stored. */
  readonly answer: (choice: ITourChoice) => void;
}
