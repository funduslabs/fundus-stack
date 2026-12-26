import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * A string field of an event's payload.
 *
 * @param event - The event.
 * @param key - The field.
 * @returns Its value, or undefined if the payload has no such string.
 */
export function eventDataStringOf(event: IEventEnvelope, key: string): string | undefined {
  const { data } = event;
  const value: unknown = typeof data === "object" && data !== null ? Reflect.get(data, key) : undefined;
  return typeof value === "string" ? value : undefined;
}
