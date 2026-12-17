import {
  type RequestBodyValidationInput,
  readValidatedRequestBody as readValidatedRequestBodyResult,
} from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { z } from "zod";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `readValidatedRequestBody` of `@fundusstack/server`, throwing its error. */
export async function readValidatedRequestBody<TOutput>(
  event: H3Event,
  input: RequestBodyValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  return orThrowHttpError(await readValidatedRequestBodyResult(event, input));
}
