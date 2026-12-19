/**
 * The fields of a secret as strings: numbers and booleans become text,
 * `null` fields are left out, objects and arrays become JSON.
 *
 * @param data - The `data` object of a Vault answer, with values of any type.
 * @returns The same fields with string values, without the `null` and `undefined` ones.
 */
export function stringFieldsOf(data: Readonly<Record<string, unknown>>): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [name, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    fields[name] = typeof value === "string" ? value : JSON.stringify(value);
  }
  return fields;
}
