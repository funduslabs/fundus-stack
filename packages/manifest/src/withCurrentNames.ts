/**
 * A manifest with the names of the earlier format replaced by the current
 * ones: `id` by `slug`, and the `label` of a permission by `title`. Read
 * until every product serves the current format. A manifest that names a
 * member both ways keeps the earlier name, so it is refused as unknown.
 * Anything that is not such an object is returned unchanged.
 */
export function withCurrentNames(value: unknown): unknown {
  if (!isRecord(value)) return value;
  const manifest = renamed(value, "id", "slug");
  const permissions = manifest["permissions"];
  if (!Array.isArray(permissions)) return manifest;
  return {
    ...manifest,
    permissions: permissions.map((permission: unknown) =>
      isRecord(permission) ? renamed(permission, "label", "title") : permission,
    ),
  };
}

/** Whether a value is an object with members, not an array. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The object with `from` renamed to `to`, unless it has no `from` or already has `to`. */
function renamed(object: Record<string, unknown>, from: string, to: string): Record<string, unknown> {
  if (!Object.hasOwn(object, from) || Object.hasOwn(object, to)) return object;
  const { [from]: value, ...rest } = object;
  return { ...rest, [to]: value };
}
