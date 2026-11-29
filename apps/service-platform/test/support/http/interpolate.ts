/** A placeholder `{name}` for a remembered value. */
const PLACEHOLDER = /\{([A-Za-z][\w.-]*)\}/g;

/**
 * Replaces every `{name}` in a path or body with the value the scenario
 * remembered under that name. Fails on a name nothing remembered, so a typo
 * never sends a literal placeholder.
 */
export function interpolate(text: string, values: ReadonlyMap<string, string>): string {
  return text.replace(PLACEHOLDER, (placeholder, name: string) => {
    const value = values.get(name);
    if (value === undefined) throw new Error(`Nothing was remembered as "${name}" (used in ${placeholder}).`);
    return value;
  });
}
