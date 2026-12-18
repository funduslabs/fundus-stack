import type { RequestHandler } from "msw";

/**
 * The handlers of a story: a list, or named lists, so a story replaces one
 * of its meta's lists by name and keeps the others (Storybook merges
 * parameters object by object, but replaces arrays).
 */
export type IMockApiHandlers =
  | readonly RequestHandler[]
  | Readonly<Record<string, readonly RequestHandler[]>>;
