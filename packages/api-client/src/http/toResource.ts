import type { ResourceReading } from "../interfaces/ResourceReading.ts";
import { malformedAnswer } from "./malformedAnswer.ts";

/**
 * A JSON:API resource object as a domain object: its `id` and its
 * attributes, flat. Anything else than an object of the expected `type`
 * with a string `id` and an `attributes` object is a malformed answer; the
 * attributes are taken as the generated contract describes them.
 */
export function toResource<TResource>(service: string, value: unknown, reading: ResourceReading): TResource {
  if (
    !isRecord(value) ||
    value.type !== reading.type ||
    typeof value.id !== "string" ||
    value.id === "" ||
    !isRecord(value.attributes)
  ) {
    throw malformedAnswer(service, reading.operation);
  }
  return { ...value.attributes, id: value.id } as TResource;
}

/** Whether a value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
