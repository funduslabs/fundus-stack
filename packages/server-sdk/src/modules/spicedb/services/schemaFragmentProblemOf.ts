import type { ISchemaFragment } from "../interfaces/ISchemaFragment.ts";

/** `/* … *\/` and `// …` comments of a schema text. */
const COMMENT_PATTERN = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu;

/** Characters that open a string literal or escape one; a fragment needs none. */
const LITERAL_PATTERN = /["'`\\]/u;

/** A top-level block: `definition <name> { … }` or `caveat <name>(…) { … }`, without nested braces. */
const BLOCK_PATTERN = /^(definition|caveat)\s+([a-z0-9_/]+)\s*(?:\([^(){}]*\))?\s*\{([^{}]*)\}/u;

/** The name of a definition or caveat after `<namespace>/`. */
const LOCAL_NAME_PATTERN = /^[a-z][a-z0-9_]*$/u;

/** A relation statement. */
const RELATION_PATTERN = /^relation [a-z][a-z0-9_]* ?: ?[^=]+$/u;

/** The relation every resource definition needs, and nothing else as its type. */
const TENANT_RELATION_PATTERN = /^relation tenant ?: ?tenant$/u;

/** A permission statement, optionally typed: its name and expression. */
const PERMISSION_PATTERN = /^permission ([a-z][a-z0-9_]*) ?(?:: ?[^=]+)?= ?(.+)$/u;

/** The gate every permission of a product ends with. */
const TENANT_GATE_PATTERN = /& ?tenant->member$/u;

/** A line SpiceDB ends a statement after: one ending in a name, `)` or `*`. */
const STATEMENT_END_PATTERN = /[a-z0-9_)*]$/iu;

/** The message for text that is not a block or statement this check reads. */
const UNREADABLE = "its SpiceDB schema cannot be read";

/**
 * Why a product's SpiceDB schema fragment breaks the rules for fragments,
 * or `undefined` when it follows them: it holds only
 * definitions and caveats, each named `<namespace>/…`; every definition has
 * `relation tenant: tenant`; and every permission ends with
 * `& tenant->member` with no `+` or `-` outside parentheses before it, so
 * the gate applies to the whole expression whatever the operator
 * precedence. The check refuses rather than guesses: a lone carriage
 * return (SpiceDB ends a `//` comment there), string literals, nested
 * braces and anything else it does not read make the fragment unreadable;
 * `;` between blocks is allowed. An empty fragment follows the rules.
 *
 * @param input - The fragment text and the namespace of the product it belongs to.
 * @returns The reason the fragment breaks the rules, or `undefined` when it follows them.
 */
export function schemaFragmentProblemOf(input: ISchemaFragment): string | undefined {
  const text = input.fragment.replaceAll("\r\n", "\n");
  if (text.includes("\r")) return UNREADABLE;
  let rest = text.replaceAll(COMMENT_PATTERN, " ").replace(/^[\s;]+/u, "");
  if (LITERAL_PATTERN.test(rest)) return UNREADABLE;
  while (rest !== "") {
    const block = BLOCK_PATTERN.exec(rest);
    if (block === null) return UNREADABLE;
    const problem = blockProblemOf(block, input.namespace);
    if (problem !== undefined) return problem;
    rest = rest.slice(block[0].length).replace(/^[\s;]+/u, "");
  }
  return undefined;
}

/** Why a definition or caveat breaks the rules, or `undefined`. */
function blockProblemOf(block: RegExpExecArray, namespace: string): string | undefined {
  const [, kind = "", name = "", body = ""] = block;
  const local = name.startsWith(`${namespace}/`) ? name.slice(namespace.length + 1) : "";
  if (!LOCAL_NAME_PATTERN.test(local)) return `the ${kind} ${name} is outside ${namespace}/`;
  return kind === "definition" ? definitionProblemOf(name, body) : undefined;
}

/** Why the body of a definition breaks the rules, or `undefined`. */
function definitionProblemOf(name: string, body: string): string | undefined {
  const statements = statementsOf(body);
  if (!statements.some((statement) => TENANT_RELATION_PATTERN.test(statement))) {
    return `the definition ${name} has no relation tenant`;
  }
  for (const statement of statements) {
    if (RELATION_PATTERN.test(statement)) continue;
    const permission = PERMISSION_PATTERN.exec(statement);
    if (permission === null) return UNREADABLE;
    const [, permissionName = "", expression = ""] = permission;
    if (!TENANT_GATE_PATTERN.test(expression) || hasTopLevelUnionOrExclusion(expression)) {
      return `the permission ${permissionName} of ${name} does not end with & tenant->member`;
    }
  }
  return undefined;
}

/**
 * The statements of a definition body, split the way SpiceDB splits them:
 * at `;`, and at the end of a line that ends in a name, `)` or `*`; a line
 * ending in anything else (an operator, `(`, `|`) continues on the next.
 * Whitespace is collapsed and removed around `->`.
 */
function statementsOf(body: string): string[] {
  const statements: string[] = [];
  let open = "";
  for (const line of body.split("\n")) {
    const split = splitLine(open, line);
    statements.push(...split.statements);
    open = split.open;
  }
  if (open.trim() !== "") statements.push(open);
  return statements.map((statement) =>
    statement
      .replaceAll(/\s+/gu, " ")
      .replaceAll(/ ?-> ?/gu, "->")
      .trim(),
  );
}

/** The statements a line ends, given the statement still open before it, and the one it leaves open. */
function splitLine(open: string, line: string): { readonly statements: string[]; readonly open: string } {
  const statements: string[] = [];
  let rest = open;
  for (const [index, part] of line.split(";").entries()) {
    if (index > 0 && rest.trim() !== "") {
      statements.push(rest);
      rest = "";
    }
    rest = `${rest} ${part}`;
  }
  if (STATEMENT_END_PATTERN.test(rest.trim())) return { statements: [...statements, rest], open: "" };
  return { statements, open: rest };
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
