/** A UUID, the form of every id of the platform. */
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

/**
 * Whether a text is the id of a resource, not the slug of a product.
 *
 * @param text The id of a service account.
 * @returns `true` for a UUID.
 */
export function isResourceId(text: string): boolean {
  return UUID.test(text);
}
