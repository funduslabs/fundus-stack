import {
  type QueryValidationInput,
  readValidatedQuery as readValidatedQueryResult,
} from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { z } from "zod";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `readValidatedQuery` of `@fundusstack/server`, throwing its error. */
export async function readValidatedQuery<TOutput>(
  event: H3Event,
  input: QueryValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  return orThrowHttpError(await readValidatedQueryResult(event, input));
}
