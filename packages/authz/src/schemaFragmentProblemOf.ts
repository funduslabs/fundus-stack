import type { SchemaFragment } from "./interfaces/SchemaFragment.ts";

/** `/* … *\/` and `// …` comments of a schema text. */
const COMMENT_PATTERN = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu;

/** The head of a top-level block: `definition <name> {` or `caveat <name>(…) {`. */
const BLOCK_HEAD_PATTERN = /^(definition|caveat)\s+([a-z0-9_/]+)\s*(?:\([^)]*\))?\s*\{/u;

/** The name of a definition or caveat after `<namespace>/`. */
const LOCAL_NAME_PATTERN = /^[a-z][a-z0-9_]*$/u;

/** The relation every resource definition needs, and nothing else as its type. */
const TENANT_RELATION_PATTERN = /^relation\s+tenant\s*:\s*tenant$/u;

/** A permission statement: its name and expression. */
const PERMISSION_PATTERN = /^permission\s+([a-z0-9_]+)\s*=\s*([\s\S]+)$/u;

/** The gate every permission of a product ends with. */
const TENANT_GATE_PATTERN = /&\s*tenant->member$/u;

/**
 * Why a product's SpiceDB schema fragment breaks the rules of ADR G-0011
 * §7.2 and §7.4.6, or `undefined` when it follows them: it holds only
 * definitions and caveats, each named `<namespace>/…`; every definition has
 * `relation tenant: tenant`; and every permission is an intersection that
 * ends with `& tenant->member`, so no `+` or `-` reaches past the gate. An
 * empty fragment follows them.
 */
export function schemaFragmentProblemOf(input: SchemaFragment): string | undefined {
  let rest = input.fragment.replaceAll(COMMENT_PATTERN, " ").trim();
  while (rest !== "") {
    const head = BLOCK_HEAD_PATTERN.exec(rest);
    const end = head === null ? -1 : closingBraceOf(rest, head[0].length);
    if (head === null || end === -1) return "its SpiceDB schema cannot be read";
    const [, kind = "", name = ""] = head;
    const local = name.startsWith(`${input.namespace}/`) ? name.slice(input.namespace.length + 1) : "";
    if (!LOCAL_NAME_PATTERN.test(local)) {
      return `the ${kind} ${name} is outside ${input.namespace}/`;
    }
    if (kind === "definition") {
      const problem = definitionProblemOf(name, rest.slice(head[0].length, end));
      if (problem !== undefined) return problem;
    }
    rest = rest.slice(end + 1).trim();
  }
  return undefined;
}

/** Index of the `}` that closes the block whose body starts at `start`, or `-1`. */
function closingBraceOf(text: string, start: number): number {
  let depth = 1;
  for (let index = start; index < text.length; index += 1) {
    if (text[index] === "{") depth += 1;
    if (text[index] === "}") depth -= 1;
    if (depth === 0) return index;
  }
  return -1;
}

/** Why the body of a definition breaks the rules, or `undefined`. */
function definitionProblemOf(name: string, body: string): string | undefined {
  const statements = statementsOf(body);
  if (!statements.some((statement) => TENANT_RELATION_PATTERN.test(statement))) {
    return `the definition ${name} has no relation tenant`;
  }
  for (const statement of statements) {
    if (statement.startsWith("relation ")) continue;
    const permission = PERMISSION_PATTERN.exec(statement);
    if (permission === null) return "its SpiceDB schema cannot be read";
    const [, permissionName = "", expression = ""] = permission;
    if (!TENANT_GATE_PATTERN.test(expression) || hasTopLevelUnionOrExclusion(expression)) {
      return `the permission ${permissionName} of ${name} does not end with & tenant->member`;
    }
  }
  return undefined;
}

/**
 * The statements of a definition body, one per line; a line continues the
 * one before while that has open parentheses or either ends or starts with
 * an operator.
 */
function statementsOf(body: string): string[] {
  const statements: string[] = [];
  for (const line of body.split("\n").map((text) => text.replaceAll(/\s+/gu, " ").trim())) {
    if (line === "") continue;
    const previous = statements.at(-1);
    const continues =
      previous !== undefined &&
      (depthOf(previous) > 0 || /[-+&(>]$/u.test(previous) || /^[-+&)]/u.test(line));
    if (continues) statements[statements.length - 1] = `${previous} ${line}`;
    else statements.push(line);
  }
  return statements;
}

/** Open parentheses of a text: `(` minus `)`. */
function depthOf(text: string): number {
  return [...text].reduce(
    (depth, character) => depth + (character === "(" ? 1 : character === ")" ? -1 : 0),
    0,
  );
}

/** Whether `+` or `-` (not the arrow `->`) occurs outside parentheses. */
function hasTopLevelUnionOrExclusion(expression: string): boolean {
  let depth = 0;
  for (let index = 0; index < expression.length; index += 1) {
    const character = expression[index];
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (depth > 0) continue;
    if (character === "+") return true;
    if (character === "-" && expression[index + 1] !== ">") return true;
  }
  return false;
}
