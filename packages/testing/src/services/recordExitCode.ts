import type { WaitStrategy } from "testcontainers";

/**
 * A wait strategy that waits like the given one and, when that fails,
 * hands the container's exit code to `onExit` before Testcontainers
 * removes the container; `undefined` while it still runs.
 *
 * @param strategy - The wait strategy that decides when the container is ready.
 * @param onExit - Receives the exit code when waiting fails, before the error is rethrown.
 * @returns A wait strategy that delegates to `strategy` and records the exit code.
 */
export function recordExitCode(
  strategy: WaitStrategy,
  onExit: (exitCode: number | undefined) => void,
): WaitStrategy {
  const recording: WaitStrategy = {
    waitUntilReady: async (container, boundPorts, startTime) => {
      try {
        await strategy.waitUntilReady(container, boundPorts, startTime);
      } catch (error) {
        const state = await container
          .inspect()
          .then((info) => info.State)
          .catch(() => undefined);
        onExit(state === undefined || state.Running ? undefined : state.ExitCode);
        throw error;
      }
    },
    withStartupTimeout: (startupTimeoutMs) => {
      strategy.withStartupTimeout(startupTimeoutMs);
      return recording;
    },
    isStartupTimeoutSet: () => strategy.isStartupTimeoutSet(),
    getStartupTimeout: () => strategy.getStartupTimeout(),
  };
  return recording;
}
