/**
 * The slug of the service that published an event, the start of its type
 * (§ 8.11): the intake accepts no other, and the platform's own start with
 * `platform`.
 *
 * @param eventType - The event type, e.g. `notes.note.created`.
 * @returns The slug before the first dot.
 */
export function serviceOfEventType(eventType: string): string {
  return eventType.slice(0, eventType.indexOf("."));
}
