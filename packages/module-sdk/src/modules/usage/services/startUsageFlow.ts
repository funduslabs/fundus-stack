import type { IUncheckedUsageAction } from "../interfaces/IUncheckedUsageAction.ts";
import type { IUsageFlowRun } from "../interfaces/IUsageFlowRun.ts";

/**
 * Starts one pass through a flow and reports its steps. It ends once, as
 * succeeded or cancelled; refusals in between do not end it.
 *
 * @param flow The name of the flow.
 * @param report Takes the actions.
 * @returns The pass.
 */
export function startUsageFlow(flow: string, report: (action: IUncheckedUsageAction) => void): IUsageFlowRun {
  const startedAt = performance.now();
  let sending = 0;
  let hasLeft = false;
  let isOver = false;
  function end(name: "flow_succeeded" | "flow_cancelled"): void {
    if (isOver) return;
    isOver = true;
    report({ name, flow, durationMs: performance.now() - startedAt });
  }
  function fail(error?: unknown): void {
    if (!isOver) report({ name: "flow_failed", flow, error });
  }
  report({ name: "flow_started", flow });
  return {
    fail,
    succeed: () => end("flow_succeeded"),
    leave() {
      hasLeft = true;
      if (sending === 0) end("flow_cancelled");
    },
    async send(request) {
      sending += 1;
      try {
        const result = await request();
        end("flow_succeeded");
        return result;
      } catch (error) {
        // `undefined` stands for the check of the form.
        fail(error ?? null);
        throw error;
      } finally {
        sending -= 1;
        if (hasLeft && sending === 0) end("flow_cancelled");
      }
    },
  };
}
