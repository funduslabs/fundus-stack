import { useContext, useEffect, useId, useSyncExternalStore } from "react";
import type { IUseQuestionTurnArgs } from "../interfaces/IUseQuestionTurnArgs.ts";
import { QuestionQueueContext } from "../providers/QuestionQueueContext.ts";

/** Subscribes to nothing, without a queue. */
function subscribeToNothing(): () => void {
  return () => undefined;
}

/**
 * Asks for a turn while the component is mounted, so that a page never
 * shows two questions at once.
 *
 * @param args See {@link IUseQuestionTurnArgs}.
 * @returns Whether the question may show now; always without a `QuestionQueueProvider`.
 */
export function useQuestionTurn({ isFirst = false }: IUseQuestionTurnArgs = {}): boolean {
  const queue = useContext(QuestionQueueContext);
  const id = useId();
  useEffect(() => queue?.enter(id, isFirst), [queue, id, isFirst]);
  return useSyncExternalStore(
    queue?.subscribe ?? subscribeToNothing,
    () => queue === undefined || queue.current() === id,
  );
}
