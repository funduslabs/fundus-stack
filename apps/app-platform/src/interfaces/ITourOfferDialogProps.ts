import type { ITour } from "./ITour.ts";
import type { ITourChoice } from "./ITourChoice.ts";

/** Props of `TourOfferDialog`. */
export interface ITourOfferDialogProps {
  /** The tour the question names. */
  readonly tour: ITour;
  /** Gets the answer; closing the question is `exploration`. */
  readonly onAnswer: (choice: ITourChoice) => void;
}
