/**
 * The slug of the tenant `platform.setup` creates, a DNS label made of the
 * name of the organisation; `organisation` when the name has no Latin
 * letter or digit.
 */
export function slugOfOrganisation(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replace(/^-/u, "")
    .slice(0, 63)
    .replace(/-$/u, "");
  return slug === "" ? "organisation" : slug;
}
