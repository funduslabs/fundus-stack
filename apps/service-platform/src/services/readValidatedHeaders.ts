import { readValidatedHeaders as readValidatedHeadersResult } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { z } from "zod";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `readValidatedHeaders` of `@fundusstack/server`, throwing its error. */
export function readValidatedHeaders<TOutput>(event: H3Event, schema: z.ZodType<TOutput>): TOutput {
  return orThrowHttpError(readValidatedHeadersResult(event, schema));
}
