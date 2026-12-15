/**
 * The path of a test internal subscriber on the stub product, as
 * `testInternalSubscribers` configures it.
 */
export function internalSubscriberPathOf(subscriber: string): string {
  return `/${subscriber}/platform-events`;
}
