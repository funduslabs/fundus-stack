import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IResourceReading } from "../interfaces/IResourceReading.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";

/**
 * A resource object of the expected `type` as its attributes and `id`,
 * parsed with the schema of the reading.
 *
 * @param service - The name of the service.
 * @param value - The resource object.
 * @param reading - The operation, the expected type and the schema of the resource.
 * @returns The resource, or `internal` (`502`) for anything else.
 */
export function toResource<TResource>(
  service: string,
  value: unknown,
  reading: IResourceReading<TResource>,
): IResult<TResource, IApiError> {
  if (
    !isRecord(value) ||
    value.type !== reading.type ||
    typeof value.id !== "string" ||
    value.id === "" ||
    !isRecord(value.attributes)
  ) {
    return err(malformedAnswer(service, reading.operation));
  }
  const parsed = reading.schema.safeParse({ ...value.attributes, id: value.id });
  return parsed.success ? ok(parsed.data) : err(malformedAnswer(service, reading.operation));
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
