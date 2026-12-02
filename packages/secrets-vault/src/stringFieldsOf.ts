/**
 * The fields of a secret as strings: numbers and booleans become text,
 * `null` fields are left out, objects and arrays become JSON.
 */
export function stringFieldsOf(data: Readonly<Record<string, unknown>>): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [name, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    fields[name] =
      typeof value === "string" ? value : typeof value === "object" ? JSON.stringify(value) : String(value);
  }
  return fields;
}
