/**
 * Sets a value in a config object by the path of its keys, creating the
 * missing levels; a key made of digits is an index of a list that exists.
 */
export function setConfigSetting(
  config: Record<string, unknown>,
  setting: { readonly path: readonly string[]; readonly value: unknown },
): void {
  const keys = [...setting.path];
  const last = keys.pop();
  if (last === undefined) throw new Error("A setting needs a path.");
  let level: Record<string, unknown> = config;
  for (const key of keys) {
    const next = level[key];
    if (typeof next !== "object" || next === null) {
      const created: Record<string, unknown> = {};
      level[key] = created;
      level = created;
    } else {
      level = next as Record<string, unknown>;
    }
  }
  level[last] = setting.value;
}
