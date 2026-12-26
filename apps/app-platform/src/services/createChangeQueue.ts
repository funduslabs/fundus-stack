import { err } from "@fundusstack/platform-sdk/core";

/**
 * Runs changes of the router one after the other: a swap of the tree must
 * not meet a load of the old one.
 *
 * @returns The function that queues a change.
 */
export function createChangeQueue(): (task: () => Promise<void>) => void {
  let changes: Promise<unknown> = Promise.resolve();
  return (task) => {
    // A failed change does not stop the ones after it.
    changes = changes.then(task).catch((error: unknown) => err(error));
  };
}
