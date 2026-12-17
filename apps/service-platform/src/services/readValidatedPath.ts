import { readValidatedPath as readValidatedPathResult } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { z } from "zod";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `readValidatedPath` of `@fundusstack/server`, throwing its error. */
export async function readValidatedPath<TOutput>(
  event: H3Event,
  schema: z.ZodType<TOutput>,
): Promise<TOutput> {
  return orThrowHttpError(await readValidatedPathResult(event, schema));
}
