/** A version as major, minor and patch. */
type IVersion = readonly [number, number, number];

/** One comparison of a range: `>=1.2.0`. */
interface IComparator {
  /** The operator. */
  readonly operator: ">=" | ">" | "<=" | "<" | "=";
  /** The version compared with. */
  readonly version: IVersion;
}

/**
 * Whether `version` is in the semver `range`. Supports `^`, `~`, `x`, `*`,
 * partial versions, `>=`, `>`, `<=`, `<`, `=`, ranges separated by spaces
 * (and) and `||` (or). Pre-release tags are ignored.
 * @param version The version, `3.2.1`.
 * @param range The range, `^3.2`.
 * @returns `false` also when either is invalid.
 */
export function satisfiesRange(version: string, range: string): boolean {
  const parsed = partsOf(version.trim().replace(/^v/u, ""));
  if (parsed?.length !== 3) return false;
  const exact = versionOf(parsed);
  return range.split("||").some((part) => {
    const comparators = part.trim().split(/\s+/u).filter(Boolean).map(comparatorsOf);
    if (comparators.length === 0 || comparators.some((list) => list === undefined)) return false;
    return comparators.flatMap((list) => list ?? []).every((comparator) => matches(exact, comparator));
  });
}

/** The numbers of a version up to the first `x` or `*`; `undefined` if invalid. */
function partsOf(text: string): readonly number[] | undefined {
  const core = text.split(/[-+]/u)[0] ?? "";
  if (core === "" || core === "*") return [];
  const parts = core.split(".");
  const wildcard = parts.findIndex((part) => /^[xX*]$/u.test(part));
  const numbers = wildcard === -1 ? parts : parts.slice(0, wildcard);
  if (parts.length > 3 || numbers.some((part) => !/^\d+$/u.test(part))) return undefined;
  return numbers.map(Number);
}

/** The version of up to three parts; missing parts are zero. */
function versionOf(parts: readonly number[]): IVersion {
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

/** The comparators of one token of a range. */
function comparatorsOf(token: string): readonly IComparator[] | undefined {
  const match = /^(\^|~|>=|<=|>|<|=)?(.*)$/u.exec(token);
  const operator = match?.[1] ?? "";
  const parts = partsOf(match?.[2] ?? "");
  return parts === undefined ? undefined : comparatorsWith(operator, parts);
}

/** The comparators of `operator` with the version `parts`. */
function comparatorsWith(operator: string, parts: readonly number[]): readonly IComparator[] {
  const base = versionOf(parts);
  if (operator === "^") return between(base, caretUpper(parts));
  if (operator === "~") return between(base, tildeUpper(parts));
  if (operator === ">=" || operator === ">" || operator === "<=" || operator === "<") {
    return [{ operator, version: base }];
  }
  if (parts.length === 3) return [{ operator: "=", version: base }];
  return between(base, parts.length === 0 ? undefined : bump(parts, parts.length - 1));
}

/** `>=lower` and, with an upper bound, `<upper`. */
function between(lower: IVersion, upper: IVersion | undefined): readonly IComparator[] {
  const from: IComparator = { operator: ">=", version: lower };
  return upper === undefined ? [from] : [from, { operator: "<", version: upper }];
}

/** The exclusive upper bound of `^`: the first non-zero part is raised. */
function caretUpper(parts: readonly number[]): IVersion | undefined {
  if (parts.length === 0) return undefined;
  const index = parts.findIndex((part, position) => part > 0 || position === parts.length - 1);
  return bump(parts, Math.min(index, 2));
}

/** The exclusive upper bound of `~`: the minor version, or the major version if no minor is given. */
function tildeUpper(parts: readonly number[]): IVersion | undefined {
  if (parts.length === 0) return undefined;
  return bump(parts, parts.length === 1 ? 0 : 1);
}

/** The version with part `index` raised by one and the following parts zero. */
function bump(parts: readonly number[], index: number): IVersion {
  const raised = [0, 1, 2].map((position) => {
    if (position < index) return parts[position] ?? 0;
    return position === index ? (parts[position] ?? 0) + 1 : 0;
  });
  return versionOf(raised);
}

/** Whether `version` fulfils `comparator`. */
function matches(version: IVersion, { operator, version: other }: IComparator): boolean {
  const order = version[0] - other[0] || version[1] - other[1] || version[2] - other[2];
  if (operator === ">=") return order >= 0;
  if (operator === ">") return order > 0;
  if (operator === "<=") return order <= 0;
  if (operator === "<") return order < 0;
  return order === 0;
}
