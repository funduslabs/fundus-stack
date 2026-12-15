/**
 * The signing secret of a test internal subscriber, as
 * `testInternalSubscribers` configures it: `whsec_` and the base64 of 32
 * bytes derived from the name. Test data only.
 */
export function internalSubscriberSecretOf(subscriber: string): string {
  return `whsec_${Buffer.alloc(32, subscriber).toString("base64")}`;
}
