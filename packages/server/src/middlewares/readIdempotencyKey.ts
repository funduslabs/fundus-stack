import { z } from "zod";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Returns the `Idempotency-Key` of the request when its operation documents
 * the header (every `POST` that creates something), otherwise `undefined`.
 */
export function readIdempotencyKey(context: ServerRequestContext): string | undefined {
  const schema = context.operation?.headerParameters;
  if (!(schema instanceof z.ZodObject) || !("idempotency-key" in schema.shape)) return undefined;
  const key = context.request.headers.get("idempotency-key");
  return key === null || key === "" ? undefined : key;
}
