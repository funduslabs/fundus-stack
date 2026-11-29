import type { Middleware } from "./Middleware.ts";
import type { NextHandler } from "./NextHandler.ts";

/**
 * What {@link runPipeline} needs.
 */
export interface PipelineInput {
  /** Middlewares in order, outermost first. */
  readonly middlewares: readonly Middleware[];
  /** The step after the last middleware. */
  readonly terminal: NextHandler;
}
