/** A made-up resource id (UUIDv7 form) for the fixtures: the same `kind` and `n` give the same id. */
export function testId(kind: number, n: number): string {
  return `01900000-${kind.toString(16).padStart(4, "0")}-7000-9000-${n.toString(16).padStart(12, "0")}`;
}
