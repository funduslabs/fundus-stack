import type { Middleware } from "./Middleware.ts";
import type { NextHandler } from "./NextHandler.ts";
import type { ServerRequestContext } from "./ServerRequestContext.ts";

/**
 * What {@link runPipeline} needs.
 */
export interface PipelineInput<TContext extends ServerRequestContext> {
  /** Middlewares in order, outermost first. */
  readonly middlewares: readonly Middleware<TContext>[];
  /** The step after the last middleware. */
  readonly terminal: NextHandler<TContext>;
}
