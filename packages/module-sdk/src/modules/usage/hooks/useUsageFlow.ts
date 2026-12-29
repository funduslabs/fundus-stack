import { useEffect, useMemo, useRef } from "react";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { usePlatform } from "../../../PlatformContext.tsx";
import type { IUsageFlow } from "../interfaces/IUsageFlow.ts";
import type { IUsageFlowRun } from "../interfaces/IUsageFlowRun.ts";
import type { IUseUsageFlowArgs } from "../interfaces/IUseUsageFlowArgs.ts";
import { startUsageFlow } from "../services/startUsageFlow.ts";

/**
 * Reports the start, success, failure and cancelling of a flow. It starts
 * when the form or dialog opens, and is cancelled when that closes or
 * unmounts without a success.
 *
 * ```tsx
 * const flow = useUsageFlow({ flow: "create_note", isOpen });
 * const create = useMutation({ mutationFn: flow.track((draft: IDraft) => createNote(draft)) });
 * ```
 *
 * @param args The name of the flow and whether it is open.
 * @returns What reports its steps, the same object on every render.
 */
export function useUsageFlow<const TFlow extends string>({
  flow,
  isOpen = true,
}: IUseUsageFlowArgs<TFlow>): IUsageFlow {
  const { usage } = usePlatformRuntime();
  const { slug } = usePlatform().module;
  const run = useRef<IUsageFlowRun>(undefined);
  useEffect(() => {
    if (!isOpen) return undefined;
    const started = startUsageFlow(flow, (action) => usage.reportAction(slug, action));
    run.current = started;
    return () => {
      run.current = undefined;
      started.leave();
    };
  }, [flow, isOpen, usage, slug]);
  return useMemo(() => {
    function track<TArgs extends unknown[], TResult>(
      send: (...args: TArgs) => Promise<TResult>,
    ): (...args: TArgs) => Promise<TResult> {
      return (...args) => (run.current === undefined ? send(...args) : run.current.send(() => send(...args)));
    }
    return {
      track,
      fail: (error) => run.current?.fail(error),
      succeed: () => run.current?.succeed(),
    };
  }, []);
}
