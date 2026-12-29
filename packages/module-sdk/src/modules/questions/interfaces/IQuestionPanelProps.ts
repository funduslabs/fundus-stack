import type { ISignInQuestionProps } from "./ISignInQuestionProps.ts";

/** Props of `QuestionPanel`. */
export interface IQuestionPanelProps extends ISignInQuestionProps {
  /** Called when the person closes the question without an answer. */
  readonly onClose: () => void;
}
