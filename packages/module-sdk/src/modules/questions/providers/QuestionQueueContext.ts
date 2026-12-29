import { type Context, createContext } from "react";
import type { IQuestionQueue } from "../interfaces/IQuestionQueue.ts";

/** The questions of the page; `undefined` outside the host, where every question shows at once. */
export const QuestionQueueContext: Context<IQuestionQueue | undefined> = createContext<
  IQuestionQueue | undefined
>(undefined);
