// The rule of 07 Code style on module state (§ 7.12 (1) and (2)) for the oxlint plugin of oxlintPlugin.ts.
//
// fundus/module-state: no module-level `let` or `var`, and every module-level `const` holds one of the values of
// § 7.12 (2): a literal, an `as const` array or object of literals, imported bindings and functions, a call of
// `Object.freeze` on such an array or object, a function,
// a call of `memoize`, a zod schema, `createRoute`, `createRootRoute`, `createContext`, `defineExtensionPoint`,
// `defineEvent`, a Drizzle definition of a schema, table, enum, column type or relations, a call of `cva` with literal
// arguments, the result of calling `extend` on Playwright's `test`, a member of an imported JSON module, or, in a
// `*.stories.tsx` file, the `meta` object or a story object.

type Node = { type: string; parent?: Node; [key: string]: unknown };
type Context = {
  filename: string;
  report: (problem: { node: Node; message: string }) => void;
};

/** Functions whose call § 7.12 (2) allows as the value of a module-level `const`. */
const ALLOWED_CALLS = new Set([
  "memoize",
  "createRoute",
  "createRootRoute",
  "createRootRouteWithContext",
  "createContext",
  "defineExtensionPoint",
  "defineEvent",
  "pgSchema",
  "pgTable",
  "pgEnum",
  "relations",
  "customType",
  "cva",
]);
/** Methods of a Drizzle schema (`platformSchema.table(…)`) that define a table or an enum. */
const SCHEMA_METHODS = new Set(["table", "enum"]);
/** Wrappers of TypeScript that do not change the value. */
const TYPE_WRAPPERS = new Set(["TSSatisfiesExpression", "TSNonNullExpression", "ParenthesizedExpression"]);
const FUNCTIONS = new Set(["FunctionExpression", "ArrowFunctionExpression"]);
const STORIES_FILE = /\.stories\.tsx$/;
/** Names of zod schemas (§ 7.6), so that a schema made from another (`baseSchema.extend(…)`) is one too. */
const SCHEMA_NAME = /Schema$/;

/** Whether a value is a node of the syntax tree. */
function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
}

/** The child node under a key. */
function childOf(node: Node, key: string): Node | undefined {
  const value = node[key];
  return isNode(value) ? value : undefined;
}

/** The child nodes under a key. */
function childrenOf(node: Node, key: string): Node[] {
  const value = node[key];
  return Array.isArray(value) ? value.filter(isNode) : [];
}

/** The node without the TypeScript wrappers that leave its value as it is. */
function unwrapped(node: Node): Node {
  let current = node;
  while (TYPE_WRAPPERS.has(current.type)) current = childOf(current, "expression") ?? current;
  return current;
}

/** Whether a node is a literal: a string, number, boolean, `null`, regular expression, bigint or a template without expressions. */
function isLiteral(node: Node): boolean {
  if (node.type === "Literal") return true;
  if (node.type === "TemplateLiteral") return childrenOf(node, "expressions").length === 0;
  if (node.type === "UnaryExpression" && node["operator"] === "-") {
    const argument = childOf(node, "argument");
    return argument?.type === "Literal";
  }
  return false;
}

/** Whether a node is `as const`. */
function isAsConst(node: Node): boolean {
  if (node.type !== "TSAsExpression") return false;
  const type = childOf(node, "typeAnnotation");
  const name = type === undefined ? undefined : childOf(type, "typeName");
  return name?.type === "Identifier" && name["name"] === "const";
}

/** Whether a node is a member of an `as const` array or object: a literal, an identifier (also spread), a function or such an array or object. */
function isConstMember(node: Node): boolean {
  const value = unwrapped(node);
  if (value.type === "SpreadElement") return childOf(value, "argument")?.type === "Identifier";
  if (isLiteral(value) || value.type === "Identifier" || FUNCTIONS.has(value.type)) return true;
  if (isAsConst(value)) return isConstMember(childOf(value, "expression") ?? value);
  if (value.type === "ArrayExpression") return childrenOf(value, "elements").every(isConstMember);
  if (value.type === "ObjectExpression") {
    return childrenOf(value, "properties").every((property) =>
      property.type === "SpreadElement"
        ? isConstMember(property)
        : property.type === "Property" &&
          property["computed"] !== true &&
          isConstMember(childOf(property, "value") ?? property),
    );
  }
  return false;
}

/** The calls of a chain, outermost first, and the node it starts with: `z` of `z.object(…).strict()`. */
function chainOf(node: Node): { readonly calls: Node[]; readonly root: Node | undefined } {
  const calls: Node[] = [];
  let current: Node | undefined = node;
  while (
    current !== undefined &&
    (current.type === "CallExpression" || current.type === "MemberExpression")
  ) {
    if (current.type === "CallExpression") calls.push(current);
    current = current.type === "CallExpression" ? childOf(current, "callee") : childOf(current, "object");
  }
  return { calls, root: current };
}

/** Whether one call of a chain is one that § 7.12 (2) allows: `memoize(…)`, `cva(…)`, `platformSchema.table(…)`. */
function isAllowedCall(call: Node): boolean {
  const callee = childOf(call, "callee");
  if (callee?.type === "Identifier") {
    const name = String(callee["name"]);
    if (name === "cva") return childrenOf(call, "arguments").every(isConstMember);
    return ALLOWED_CALLS.has(name);
  }
  if (callee?.type !== "MemberExpression") return false;
  const property = childOf(callee, "property");
  return childOf(callee, "object")?.type === "Identifier" && SCHEMA_METHODS.has(String(property?.["name"]));
}

/** Whether a chain of calls defines a value of § 7.12 (2): a zod schema, a Drizzle table, a route. */
function isAllowedChain(node: Node): boolean {
  const { calls, root } = chainOf(node);
  if (calls.some(isAllowedCall)) return true;
  const name = root?.type === "Identifier" ? String(root["name"]) : "";
  return name === "z" || SCHEMA_NAME.test(name);
}

/** A string property of a node, or `""`. */
function textOf(node: Node | undefined, key: string): string {
  const value = node?.[key];
  return typeof value === "string" ? value : "";
}

/** Modules whose `test` is Playwright's. */
const PLAYWRIGHT_MODULES = new Set(["playwright/test", "@playwright/test"]);

/** What the imports of a file bind: Playwright's `test` and the default exports of JSON modules. */
interface ImportedNames {
  readonly playwrightTests: ReadonlySet<string>;
  readonly jsonModules: ReadonlySet<string>;
}

/** The local names of Playwright's `test` and of the default imports of JSON modules in a file. */
function importedNamesOf(program: Node): ImportedNames {
  const playwrightTests = new Set<string>();
  const jsonModules = new Set<string>();
  for (const statement of childrenOf(program, "body")) {
    if (statement.type !== "ImportDeclaration") continue;
    const source = textOf(childOf(statement, "source"), "value");
    for (const specifier of childrenOf(statement, "specifiers")) {
      const local = textOf(childOf(specifier, "local"), "name");
      const imported = childOf(specifier, "imported");
      if (PLAYWRIGHT_MODULES.has(source) && imported?.["name"] === "test") playwrightTests.add(local);
      if (source.endsWith(".json") && specifier.type === "ImportDefaultSpecifier") jsonModules.add(local);
    }
  }
  return { playwrightTests, jsonModules };
}

/** Whether a value is `test.extend(…)` of Playwright's `test`, or a member of an imported JSON module. */
function isImportedDefinition(value: Node, names: ImportedNames): boolean {
  const callee = value.type === "CallExpression" ? childOf(value, "callee") : undefined;
  if (callee?.type === "MemberExpression" && childOf(callee, "property")?.["name"] === "extend") {
    const object = childOf(callee, "object");
    return object?.type === "Identifier" && names.playwrightTests.has(String(object["name"]));
  }
  if (value.type !== "MemberExpression") return false;
  const { calls, root } = chainOf(value);
  return calls.length === 0 && root?.type === "Identifier" && names.jsonModules.has(String(root["name"]));
}

/** Whether a value is `Object.freeze(…)` of an array or object of literals, `as const` or not. */
function isFrozenLiteral(value: Node): boolean {
  if (value.type !== "CallExpression") return false;
  const callee = childOf(value, "callee");
  if (callee?.type !== "MemberExpression") return false;
  if (
    childOf(callee, "object")?.["name"] !== "Object" ||
    childOf(callee, "property")?.["name"] !== "freeze"
  ) {
    return false;
  }
  const [argument, ...rest] = childrenOf(value, "arguments");
  if (argument === undefined || rest.length > 0) return false;
  const frozen = unwrapped(isAsConst(argument) ? (childOf(argument, "expression") ?? argument) : argument);
  return (frozen.type === "ArrayExpression" || frozen.type === "ObjectExpression") && isConstMember(frozen);
}

/** Whether a value is one that § 7.12 (2) allows for a module-level `const`. */
function isAllowedValue(init: Node, filename: string, names: ImportedNames): boolean {
  const value = unwrapped(init);
  if (isImportedDefinition(value, names) || isFrozenLiteral(value)) return true;
  if (isLiteral(value) || FUNCTIONS.has(value.type)) return true;
  if (isAsConst(value)) return isConstMember(childOf(value, "expression") ?? value);
  if (value.type === "TSAsExpression")
    return isAllowedValue(childOf(value, "expression") ?? value, filename, names);
  if (STORIES_FILE.test(filename) && (value.type === "ObjectExpression" || value.type === "CallExpression")) {
    return true;
  }
  if (value.type === "CallExpression" || value.type === "MemberExpression") return isAllowedChain(value);
  return value.type === "Identifier" && SCHEMA_NAME.test(String(value["name"]));
}

/** The declarations of a statement at the top of a file, also behind `export`. */
function declarationOf(statement: Node): Node | undefined {
  if (statement.type === "VariableDeclaration") return statement;
  const declaration =
    statement.type === "ExportNamedDeclaration" ? childOf(statement, "declaration") : undefined;
  return declaration?.type === "VariableDeclaration" ? declaration : undefined;
}

export const moduleState = {
  create(context: Context) {
    return {
      Program(program: Node) {
        const names = importedNamesOf(program);
        for (const statement of childrenOf(program, "body")) {
          const declaration = declarationOf(statement);
          if (declaration === undefined || declaration["declare"] === true) continue;
          if (declaration["kind"] !== "const") {
            context.report({
              node: declaration,
              message: "No module-level let or var (07 Code style § 7.12 (1)).",
            });
            continue;
          }
          for (const declarator of childrenOf(declaration, "declarations")) {
            const init = childOf(declarator, "init");
            if (init !== undefined && isAllowedValue(init, context.filename, names)) continue;
            const literal = init === undefined ? undefined : unwrapped(init);
            const lacksAsConst =
              (literal?.type === "ArrayExpression" || literal?.type === "ObjectExpression") &&
              isConstMember(literal);
            context.report({
              node: declarator,
              message: lacksAsConst
                ? "Mark a module-level array or object of literals `as const` (07 Code style § 7.12 (2))."
                : "A module-level const holds only a value of 07 Code style § 7.12 (2): a literal, an `as const` array or object, a function, `memoize(…)`, a zod schema or another definition listed there.",
            });
          }
        }
      },
    };
  },
};
