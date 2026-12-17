/**
 * Runs changes of the router one after the other: a swap of the tree must
 * not meet a load of the old one.
 *
 * @returns The function that queues a change.
 */
export function createChangeQueue(): (task: () => Promise<void>) => void {
  let changes = Promise.resolve();
  return (task) => {
    changes = changes.then(task).catch(() => undefined);
  };
}
