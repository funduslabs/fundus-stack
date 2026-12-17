/** How long one check may take before the next one may start. */
const CHECK_DEADLINE_MS = 15_000;

/**
 * A check that runs `compare` while the page is visible, one at a time and
 * at most 15 s long; a check asked for while one runs runs once more after it.
 *
 * @param compareOf Creates the comparison from the function that ends the checks.
 * @returns The check.
 */
export function createAccessCheck(compareOf: (stop: () => void) => () => Promise<unknown>): () => void {
  let isRestarting = false;
  const compare = compareOf(() => {
    isRestarting = true;
  });
  let running: Promise<unknown> | undefined;
  let isAgain = false;
  const check = (): void => {
    if (isRestarting || document.visibilityState === "hidden") return;
    // A check asked for while one runs may concern a change that one read too early: run once more.
    if (running !== undefined) {
      isAgain = true;
      return;
    }
    const deadline = new Promise<void>((resolve) => setTimeout(resolve, CHECK_DEADLINE_MS));
    running = Promise.race([compare(), deadline]).finally(() => {
      running = undefined;
      if (!isAgain) return;
      isAgain = false;
      check();
    });
  };
  return check;
}
