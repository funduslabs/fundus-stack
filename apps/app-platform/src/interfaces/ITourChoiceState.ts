import type { ITourChoice } from "./ITourChoice.ts";

/** The attributes of `GET /auth/me/tour-choice`. */
export interface ITourChoiceState {
  /** Whether the user still has to be asked; only the owner a demo was made for ever is. */
  readonly isAsked: boolean;
  /** What the user answered; absent without an answer. */
  readonly choice?: ITourChoice;
}
