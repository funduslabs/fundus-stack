import { err, type IResult, ok } from "@fundusstack/core";
import type { ApiError } from "../interfaces/ApiError.ts";
import type { ResourceReading } from "../interfaces/ResourceReading.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";

/**
 * A resource object of the expected `type` as its attributes and `id`.
 *
 * @param service - The name of the service.
 * @param value - The resource object.
 * @param reading - The operation and the expected type.
 * @returns The resource, or `internal` (`502`) for anything else.
 */
export function toResource<TResource>(
  service: string,
  value: unknown,
  reading: ResourceReading,
): IResult<TResource, ApiError> {
  if (
    !isRecord(value) ||
    value.type !== reading.type ||
    typeof value.id !== "string" ||
    value.id === "" ||
    !isRecord(value.attributes)
  ) {
    return err(malformedAnswer(service, reading.operation));
  }
  return ok({ ...value.attributes, id: value.id } as TResource);
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
