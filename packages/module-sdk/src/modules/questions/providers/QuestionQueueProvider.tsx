import { type JSX, useState } from "react";
import type { IQuestionQueueProviderProps } from "../interfaces/IQuestionQueueProviderProps.ts";
import { createQuestionQueue } from "../services/createQuestionQueue.ts";
import { QuestionQueueContext } from "./QuestionQueueContext.ts";

/**
 * Lets the questions inside show one after the other (`useQuestionTurn`).
 *
 * @param props See {@link IQuestionQueueProviderProps}.
 * @returns The children.
 */
export function QuestionQueueProvider({ children }: IQuestionQueueProviderProps): JSX.Element {
  const [queue] = useState(createQuestionQueue);
  return <QuestionQueueContext.Provider value={queue}>{children}</QuestionQueueContext.Provider>;
}
