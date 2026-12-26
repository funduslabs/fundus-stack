import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";

/**
 * Runs relationship writes one after another: the checks of a write and
 * the write itself happen without another write in between, so two
 * concurrent claims of a resource cannot both pass. The fake platform is
 * one process, so a queue in memory is enough.
 *
 * @param state - The fake platform's state, which holds the write queue.
 * @param work - The checks and the write, run once every earlier write is done.
 * @returns What `work` resolves to.
 */
export function serializeWrite<TValue>(
  state: IFakePlatformState,
  work: () => Promise<TValue>,
): Promise<TValue> {
  return state.writeQueue.enqueue(work);
}
