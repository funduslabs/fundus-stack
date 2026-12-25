import type { IMailBudget } from "../../../interfaces/IMailBudget.ts";

/** The limits a day the codes of a lane count for (`signInCodeBudgetsOf`). */
export interface ISignInCodeBudgets {
  /** Whose limits they are: the installation's, or those of the demos. */
  readonly name: "installation" | "demo";
  /** The limits; none when nothing is set. */
  readonly budgets: readonly IMailBudget[];
}
