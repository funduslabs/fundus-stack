import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { PipelineInput } from "./interfaces/PipelineInput.ts";

/**
 * Runs the middlewares in order around the terminal step.
 */
export function runPipeline(context: RequestContext, input: PipelineInput): Promise<Response> {
  const [first, ...rest] = input.middlewares;
  if (first === undefined) return input.terminal(context);
  return first(context, (next) => runPipeline(next, { middlewares: rest, terminal: input.terminal }));
}
