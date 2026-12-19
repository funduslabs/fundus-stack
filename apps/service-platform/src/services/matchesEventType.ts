/**
 * Whether an event type is one a webhook subscription or an event stream
 * asked for: the type itself, its namespace with `.*` (`platform.user.*`), or `*`.
 *
 * @param patterns - The event types and patterns asked for.
 * @param eventType - The type of the event, e.g. `platform.user.created`.
 * @returns Whether one of the patterns matches.
 */
export function matchesEventType(patterns: readonly string[], eventType: string): boolean {
  return patterns.some((pattern) => {
    if (pattern === "*") return true;
    if (pattern.endsWith(".*")) return eventType.startsWith(pattern.slice(0, -1));
    return pattern === eventType;
  });
}
