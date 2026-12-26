import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { z } from "zod";

/** zod schemas already built, by the JSON Schema they come from. */
export const useBuiltSchemas: IMemoized<WeakMap<object, z.ZodType>> = memoize(() => new WeakMap());
