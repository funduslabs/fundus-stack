import type { IWriteQueue } from "../interfaces/IWriteQueue.ts";

/**
 * An empty queue of writes: each runs after the one queued before it has
 * settled, whether it failed or not.
 */
export function createWriteQueue(): IWriteQueue {
  let tail: Promise<void> = Promise.resolve();
  return {
    enqueue: (work) => {
      const result = tail.then(work);
      tail = result.then(
        () => undefined,
        () => undefined,
      );
      return result;
    },
  };
}
