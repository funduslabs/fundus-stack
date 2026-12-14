/**
 * @file TypeScript source of the small type expressions the generator builds.
 * Parentheses are added generously; the formatter removes the needless ones.
 */

const KEYWORDS = new Set(["string", "number", "boolean", "null", "never", "unknown"]);

/** A `/** … *\/` comment of `lines`, or nothing when there are none. */
export function commentOf(lines: readonly string[]): string {
  if (lines.length === 0) return "";
  const texts = lines.map((line) => line.trim().replace(/\r?\n/g, "\n *     ").replace(/\*\//g, "*\\/"));
  if (texts.length === 1 && !texts[0]?.includes("\n")) return `/** ${texts[0]} */\n`;
  return `/**\n * ${texts.join("\n * ")}\n */\n`;
}

export function propertyName(name: string): string {
  return /^(?:\d+|[$A-Z_a-z][$\w]*)$/.test(name) ? name : JSON.stringify(name);
}

/** An object type of ready members; each member ends its own line. */
export function objectOf(members: readonly string[]): string {
  return `{\n${members.join("\n")}\n}`;
}

function combined(types: readonly string[], operator: "|" | "&"): string {
  const unique = types.filter((type, index) => !KEYWORDS.has(type) || types.indexOf(type) === index);
  if (unique.length === 0) return "never";
  if (unique.length === 1) return unique[0] ?? "never";
  return unique.map((type) => `(${type})`).join(` ${operator} `);
}

export function unionOf(types: readonly string[]): string {
  return combined(types, "|");
}

export function intersectionOf(types: readonly string[]): string {
  return combined(types, "&");
}

export function literalOf(value: unknown): string {
  if (typeof value === "object" && value !== null) {
    throw new Error(`Unsupported literal: ${JSON.stringify(value)}`);
  }
  return JSON.stringify(value);
}

export function referenceOf(ref: string): string {
  const [root, ...pointer] = ref.replace(/^#\//, "").split("/");
  // Past the component's name, a property is reached by its name alone.
  const segments = pointer.filter((segment, index) => index < 2 || segment !== "properties");
  return `${root}${segments.map((segment) => `[${JSON.stringify(segment)}]`).join("")}`;
}
