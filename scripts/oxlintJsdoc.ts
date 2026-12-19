// The rule of 07 Code style on documentation comments (§ 7.13) for the oxlint plugin of oxlintPlugin.ts.
//
// fundus/jsdoc: every export with a declaration is directly preceded by a JSDoc comment that starts with a summary
// sentence; that of an exported function has `@param <name> <description>` for every parameter and, unless its
// return type is `void` or `Promise<void>`, `@returns <description>`; every property and method of an interface is
// directly preceded by a JSDoc comment. A destructured parameter needs a `@param` of any name, as TypeScript
// matches it by position. Re-exports (`export { a } from …`) are documented where they are declared. An
// overloaded function is documented on its overload signatures; its implementation signature needs no comment.

type Node = { type: string; parent?: Node; [key: string]: unknown };
type Comment = { type: string; value: string };
type Context = {
  filename: string;
  sourceCode: { getCommentsBefore: (node: Node) => Comment[] };
  report: (problem: { node: Node; message: string }) => void;
};

const FUNCTIONS = new Set([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression",
  "TSDeclareFunction",
]);
const MEMBERS = new Set(["TSPropertySignature", "TSMethodSignature"]);
/** `@param name text` or `@param {type} name - text`, with the name of a nested property (`args.id`) allowed. */
const PARAM_TAG = /@param\s+(?:\{[^}]*\}\s+)?\[?([\w$.]+)[^\n]*?(?:\s-)?\s+\S/g;
const RETURNS_TAG = /@returns?\s+\S/;

/** Whether a value is a node of the syntax tree. */
function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && typeof (value as Node).type === "string";
}

/** The child node of a node under a key, if it is one. */
function childOf(node: Node | undefined, key: string): Node | undefined {
  const value = node?.[key];
  return isNode(value) ? value : undefined;
}

/** The text of the JSDoc comment directly before a node, without its leading asterisks. */
function jsdocBefore(context: Context, node: Node): string | undefined {
  const comment = context.sourceCode.getCommentsBefore(node).at(-1);
  if (comment?.type !== "Block" || !comment.value.startsWith("*")) return undefined;
  return comment.value
    .split("\n")
    .map((line) => line.replace(/^\s*\*+\s?/, ""))
    .join("\n")
    .trim();
}

/** Whether the text of a JSDoc comment starts with a summary rather than a tag. */
function hasSummary(text: string): boolean {
  return text !== "" && !text.startsWith("@");
}

/** The function an exported declaration declares: a function declaration or a `const` that holds one. */
function declaredFunction(declaration: Node): Node | undefined {
  if (FUNCTIONS.has(declaration.type)) return declaration;
  if (declaration.type !== "VariableDeclaration") return undefined;
  const declarators = declaration["declarations"];
  if (!Array.isArray(declarators) || declarators.length !== 1) return undefined;
  const init = childOf(declarators[0] as Node, "init");
  return init !== undefined && FUNCTIONS.has(init.type) ? init : undefined;
}

/** The name of a parameter, or undefined if it is destructured. */
function parameterName(parameter: Node): string | undefined {
  const target =
    parameter.type === "TSParameterProperty"
      ? childOf(parameter, "parameter")
      : parameter.type === "AssignmentPattern"
        ? childOf(parameter, "left")
        : parameter.type === "RestElement"
          ? childOf(parameter, "argument")
          : parameter;
  if (target?.type === "AssignmentPattern") return parameterName(target);
  return target?.type === "Identifier" ? String(target["name"]) : undefined;
}

/** Whether a return type annotation is `void` or `Promise<void>`. */
function returnsNothing(fn: Node): boolean {
  const type = childOf(childOf(fn, "returnType"), "typeAnnotation");
  if (type?.type === "TSVoidKeyword") return true;
  if (type?.type !== "TSTypeReference" || childOf(type, "typeName")?.["name"] !== "Promise") return false;
  const parameters = childOf(type, "typeArguments")?.["params"];
  return Array.isArray(parameters) && (parameters[0] as Node | undefined)?.type === "TSVoidKeyword";
}

/** The problems of the tags of a function's JSDoc comment. */
function tagProblems(fn: Node, text: string): string[] {
  const documented = [...text.matchAll(PARAM_TAG)].map((match) => match[1] ?? "");
  const topLevel = documented.filter((name) => !name.includes("."));
  const parameters = Array.isArray(fn["params"]) ? (fn["params"] as Node[]) : [];
  const names = parameters.map(parameterName);
  const unnamed = topLevel.filter((name) => !names.includes(name));
  const problems: string[] = [];
  for (const name of names) {
    if (name === undefined) {
      if (unnamed.shift() === undefined) problems.push("a @param for a destructured parameter");
    } else if (!topLevel.includes(name)) problems.push(`@param ${name}`);
  }
  if (!returnsNothing(fn) && !RETURNS_TAG.test(text)) problems.push("@returns");
  return problems;
}

/** The name a function declares, if it has one. */
function functionName(fn: Node | undefined): string | undefined {
  const id = childOf(fn, "id");
  return id?.type === "Identifier" ? String(id["name"]) : undefined;
}

/** Whether an exported function declaration implements the exported overload signature directly before it. */
function isOverloadImplementation(node: Node, declaration: Node): boolean {
  if (declaration.type !== "FunctionDeclaration") return false;
  const siblings = node.parent?.["body"];
  if (!Array.isArray(siblings)) return false;
  const previous = siblings[siblings.indexOf(node) - 1] as Node | undefined;
  const signature = childOf(previous, "declaration");
  return (
    signature?.type === "TSDeclareFunction" &&
    functionName(signature) !== undefined &&
    functionName(signature) === functionName(declaration)
  );
}

/** Checks the JSDoc comment before an exported declaration. */
function checkExport(context: Context, node: Node): void {
  const declaration = childOf(node, "declaration");
  if (declaration === undefined || isOverloadImplementation(node, declaration)) return;
  const text = jsdocBefore(context, node);
  if (text === undefined || !hasSummary(text)) {
    context.report({
      node,
      message:
        "An export needs a JSDoc comment that starts with a summary sentence (07 Code style § 7.13 (1)).",
    });
    return;
  }
  const fn = declaredFunction(declaration);
  const problems = fn === undefined ? [] : tagProblems(fn, text);
  if (problems.length > 0) {
    context.report({
      node,
      message: `The JSDoc comment lacks ${problems.join(", ")} (07 Code style § 7.13 (2)).`,
    });
  }
}

export const jsdoc = {
  create(context: Context) {
    return {
      ExportNamedDeclaration: (node: Node) => checkExport(context, node),
      ExportDefaultDeclaration: (node: Node) => checkExport(context, node),
      TSInterfaceBody(node: Node) {
        const members = Array.isArray(node["body"]) ? (node["body"] as Node[]) : [];
        for (const member of members) {
          if (!MEMBERS.has(member.type)) continue;
          if (jsdocBefore(context, member) !== undefined) continue;
          context.report({
            node: member,
            message: "A property of an interface needs a JSDoc comment (07 Code style § 7.13 (3)).",
          });
        }
      },
    };
  },
};
