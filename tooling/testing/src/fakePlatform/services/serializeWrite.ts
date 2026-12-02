import type { FakePlatformState } from "../interfaces/FakePlatformState.ts";

/**
 * Runs relationship writes one after another: the checks of a write and
 * the write itself happen without another write in between, so two
 * concurrent claims of a resource cannot both pass. The fake platform is
 * one process, so a queue in memory is enough.
 */
export function serializeWrite<T>(state: FakePlatformState, work: () => Promise<T>): Promise<T> {
  const result = state.writeQueue.tail.then(work);
  state.writeQueue.tail = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
