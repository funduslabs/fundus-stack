import type { ReactNode } from "react";

/** Props of `SignInQuestion`. */
export interface ISignInQuestionProps {
  /** What the person is asked; the heading and accessible name of the question. */
  readonly title: ReactNode;
  /** The text and the answers: a `DialogBody` and, for answers to the whole question, a `DialogFooter`. */
  readonly children: ReactNode;
}
