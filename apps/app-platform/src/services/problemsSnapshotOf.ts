import type { IPluginProblem, IPluginRegistry } from "@fundusstack/module-sdk/host";

/**
 * A snapshot of the problems of the host's checks for `useSyncExternalStore`:
 * the same array until the problems change, since `registry.problems()`
 * builds a new one on every call.
 *
 * @param registry The registry of plugins of the page.
 * @returns The function that reads the current problems.
 */
export function problemsSnapshotOf(registry: IPluginRegistry): () => readonly IPluginProblem[] {
  let problems = registry.problems();
  let key = JSON.stringify(problems);
  return () => {
    const next = registry.problems();
    const nextKey = JSON.stringify(next);
    if (nextKey !== key) {
      problems = next;
      key = nextKey;
    }
    return problems;
  };
}
