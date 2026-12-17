/** A `{field}` segment of a link. */
const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9_]*)\}/gu;

/**
 * The path in the console of what a notification is about: the template's
 * link below the product's pages, `/<slug>/…`, each `{field}` filled from the
 * event's `data` and percent-encoded as one segment. `null` when a field is
 * missing, empty or no string or number, so a notification never links to a
 * page that does not exist.
 *
 * @param product The slug of the product.
 * @param template The link of the manifest's template, e.g. `/notebooks/{notebook}`.
 * @param data The `data` of the event.
 * @returns The path, or `null`.
 */
export function fillLink(product: string, template: string, data: unknown): string | null {
  const fields = new Map(typeof data === "object" && data !== null ? Object.entries(data) : []);
  const segmentOf = (name: string): string | undefined => {
    const value: unknown = fields.get(name);
    return (typeof value === "string" && value !== "") || typeof value === "number"
      ? encodeURIComponent(String(value))
      : undefined;
  };
  const names = [...template.matchAll(PLACEHOLDER)].map((match) => match[1] ?? "");
  if (names.some((name) => segmentOf(name) === undefined)) return null;
  const path = template.replaceAll(PLACEHOLDER, (_placeholder, name: string) => segmentOf(name) ?? "");
  return path === "/" ? `/${product}` : `/${product}${path}`;
}
