import type { IQuestionQueue } from "../interfaces/IQuestionQueue.ts";

/**
 * The questions of a page in the order they arrived. One that is not ready
 * yet has not arrived, so it holds nobody up.
 *
 * @returns The queue, empty.
 */
export function createQuestionQueue(): IQuestionQueue {
  const listeners = new Set<() => void>();
  let waiting: readonly string[] = [];
  function update(next: readonly string[]): void {
    waiting = next;
    for (const listener of listeners) listener();
  }
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    current: () => waiting[0],
    enter(id, isFirst) {
      update(isFirst ? [id, ...waiting] : [...waiting, id]);
      return () => update(waiting.filter((other) => other !== id));
    },
  };
}
