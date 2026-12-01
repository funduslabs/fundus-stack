import type { PipelineInput } from "./interfaces/PipelineInput.ts";
import type { ServerRequestContext } from "./interfaces/ServerRequestContext.ts";

/**
 * Runs the middlewares in order around the terminal step.
 */
export function runPipeline<TContext extends ServerRequestContext>(
  context: TContext,
  input: PipelineInput<TContext>,
): Promise<Response> {
  const [first, ...rest] = input.middlewares;
  if (first === undefined) return input.terminal(context);
  return first(context, (next) => runPipeline(next, { middlewares: rest, terminal: input.terminal }));
}
