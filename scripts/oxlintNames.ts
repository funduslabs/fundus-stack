// The rules of 07 Code style on names and types (§ 7.6 (1) and (3), § 7.7 (1) and (3), § 7.2 (2)) for the oxlint
// plugin of oxlintPlugin.ts. Both read only the syntax tree, so they see a boolean only where its type or value is
// written (a `boolean` annotation, a boolean literal, `!x`, a comparison or `z.boolean()`); a name that a standard
// or a third party fixes is exempted with a disable comment that names it.
//
// fundus/names: interfaces and type aliases are named `I<Name>`, arguments interfaces `I<Function>Args` and never
// `…Input`, `…Options`, `…Params`, type parameters `T<Name>`, module-level constants of literals in UPPER_SNAKE_CASE,
// and booleans start with `is`, `has`, `can` or `should`.
// fundus/types: a type alias is one of the kinds of § 7.7 (1), interface properties and arrays in interfaces and
// parameters are `readonly` (§ 7.7 (3)), and interfaces and type aliases lie in `interfaces/` (§ 7.2 (2)).

type Node = { type: string; parent?: Node; [key: string]: unknown };
type Context = {
  filename: string;
  report: (problem: { node: Node; message: string }) => void;
};

const I_NAME = /^I[A-Z]/;
const T_NAME = /^T[A-Z]/;
const UPPER_SNAKE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/;
const BOOLEAN_NAME = /^(?:is|has|can|should)[A-Z0-9]/;
/** Suffixes of an arguments interface that § 7.6 (1) replaces with `Args`. */
const ARGS_SUFFIX = /(?:Input|Options|Params|Parameters|Arguments)$/;
/** Operators whose result is a boolean. */
const BOOLEAN_OPERATORS = new Set(["===", "!==", "==", "!=", "<", ">", "<=", ">=", "instanceof", "in"]);
/** zod functions that create a boolean schema. */
const ZOD_BOOLEANS = /^z\.(?:boolean|coerce\.boolean|stringbool)$/;
/** Kinds of type alias that § 7.7 (1) allows. */
const ALIAS_KINDS = new Set([
  "TSUnionType",
  "TSIntersectionType",
  "TSMappedType",
  "TSConditionalType",
  "TSTemplateLiteralType",
  "TSTupleType",
  "TSLiteralType",
  "TSStringKeyword",
  "TSNumberKeyword",
  "TSBooleanKeyword",
  "TSBigIntKeyword",
  "TSSymbolKeyword",
  "TSNullKeyword",
  "TSUndefinedKeyword",
  "TSUnknownKeyword",
  "TSNeverKeyword",
  "TSVoidKeyword",
  "TSObjectKeyword",
]);
/** Utility types of TypeScript that are mapped or conditional types, so an alias of one is of that kind. */
const MAPPED_OR_CONDITIONAL = new Set([
  "Pick",
  "Omit",
  "Partial",
  "Required",
  "Readonly",
  "Record",
  "NonNullable",
  "Extract",
  "Exclude",
  "ReturnType",
  "Parameters",
  "Awaited",
  "InstanceType",
]);
const FUNCTIONS = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);
/** Nodes whose `params` are parameters (§ 7.7 (3)). */
const SIGNATURES = new Set([
  ...FUNCTIONS,
  "TSFunctionType",
  "TSMethodSignature",
  "TSCallSignatureDeclaration",
  "TSConstructSignatureDeclaration",
  "TSDeclareFunction",
]);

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

/** The name of an identifier. */
function nameOf(node: Node | undefined): string | undefined {
  const name = node?.type === "Identifier" ? node["name"] : undefined;
  return typeof name === "string" ? name : undefined;
}

/** The dotted name of an identifier, a member expression or a qualified type name (`z.coerce.boolean`). */
function dottedNameOf(node: Node | undefined): string | undefined {
  if (node === undefined) return undefined;
  if (node.type === "Identifier") return nameOf(node);
  const [left, right] =
    node.type === "MemberExpression"
      ? ["object", "property"]
      : node.type === "TSQualifiedName"
        ? ["left", "right"]
        : [];
  if (left === undefined || right === undefined) return undefined;
  const head = dottedNameOf(childOf(node, left));
  const tail = nameOf(childOf(node, right));
  return head === undefined || tail === undefined ? undefined : `${head}.${tail}`;
}

/** Whether a node lies inside `declare module` or `declare global`, which augments a type of another package. */
function isAugmentation(node: Node): boolean {
  for (let current = node.parent; isNode(current); current = current.parent) {
    if (current.type === "TSModuleDeclaration" || current.type === "TSGlobalDeclaration") return true;
  }
  return false;
}

/** The type written in a type annotation. */
function annotatedType(node: Node): Node | undefined {
  const annotation = childOf(node, "typeAnnotation");
  return annotation?.type === "TSTypeAnnotation" ? childOf(annotation, "typeAnnotation") : annotation;
}

/** Whether a written type is `boolean`, `true` or `false`, alone or with `undefined` or `null`. */
function isBooleanType(type: Node | undefined): boolean {
  if (type === undefined) return false;
  if (type.type === "TSBooleanKeyword") return true;
  if (type.type === "TSLiteralType") return typeof childOf(type, "literal")?.["value"] === "boolean";
  if (type.type !== "TSUnionType") return false;
  const members = childrenOf(type, "types").filter(
    (member) => member.type !== "TSUndefinedKeyword" && member.type !== "TSNullKeyword",
  );
  return members.length > 0 && members.every(isBooleanType);
}

/** Whether an expression is a boolean by its form: a boolean literal, `!x` or a comparison. */
function isBooleanValue(node: Node | undefined): boolean {
  if (node === undefined) return false;
  if (node.type === "Literal") return typeof node["value"] === "boolean";
  if (node.type === "UnaryExpression") return node["operator"] === "!";
  if (node.type === "BinaryExpression") return BOOLEAN_OPERATORS.has(String(node["operator"]));
  if (
    node.type === "TSAsExpression" ||
    node.type === "TSSatisfiesExpression" ||
    node.type === "ParenthesizedExpression"
  ) {
    return isBooleanValue(childOf(node, "expression"));
  }
  return false;
}

/** Whether an expression is a zod boolean schema, also with methods called on it (`z.boolean().default(false)`). */
function isZodBoolean(node: Node | undefined): boolean {
  let current = node;
  while (current?.type === "CallExpression") {
    const callee = childOf(current, "callee");
    if (ZOD_BOOLEANS.test(dottedNameOf(callee) ?? "")) return true;
    current = callee?.type === "MemberExpression" ? childOf(callee, "object") : undefined;
  }
  return false;
}

/** Whether an expression is a literal of § 7.6 (1): a string, number, boolean, `null`, bigint, regular expression or template without expressions. */
function isLiteral(node: Node): boolean {
  if (node.type === "Literal") return true;
  if (node.type === "TemplateLiteral") return childrenOf(node, "expressions").length === 0;
  if (node.type === "UnaryExpression" && node["operator"] === "-")
    return childOf(node, "argument")?.type === "Literal";
  return false;
}

/** Whether a node is `<value> as const`. */
function isAsConst(node: Node): boolean {
  if (node.type !== "TSAsExpression") return false;
  return dottedNameOf(childOf(childOf(node, "typeAnnotation") ?? node, "typeName")) === "const";
}

/** Whether a member of an `as const` value is a literal, an imported binding or such an array or object. */
function isConstMember(node: Node): boolean {
  if (node.type === "TSSatisfiesExpression" || node.type === "ParenthesizedExpression") {
    return isConstMember(childOf(node, "expression") ?? node);
  }
  if (isLiteral(node) || node.type === "Identifier") return true;
  if (node.type === "SpreadElement") return childOf(node, "argument")?.type === "Identifier";
  if (node.type === "ArrayExpression") return childrenOf(node, "elements").every(isConstMember);
  if (node.type !== "ObjectExpression") return false;
  return childrenOf(node, "properties").every((property) =>
    property.type === "SpreadElement"
      ? isConstMember(property)
      : property["computed"] !== true && isConstMember(childOf(property, "value") ?? property),
  );
}

/** Whether a module-level `const` holds a constant of § 7.6 (1): a literal or an `as const` array or object of literals or imported bindings. */
function isLiteralConstant(init: Node | undefined): boolean {
  let value = init;
  while (value?.type === "TSSatisfiesExpression" || value?.type === "ParenthesizedExpression") {
    value = childOf(value, "expression");
  }
  if (value === undefined) return false;
  if (isLiteral(value)) return true;
  return isAsConst(value) && isConstMember(childOf(value, "expression") ?? value);
}

/** Whether a variable declaration lies at the top of its file, also behind `export`. */
function isModuleLevel(declaration: Node): boolean {
  const parent = declaration.parent;
  return (
    parent?.type === "Program" ||
    (parent?.type === "ExportNamedDeclaration" && parent.parent?.type === "Program")
  );
}

/** The name of the function a parameter belongs to: a declaration, or a function assigned to a variable or property. */
function functionNameOf(fn: Node): string | undefined {
  const own = nameOf(childOf(fn, "id")) ?? nameOf(childOf(fn, "key"));
  if (own !== undefined) return own;
  const holder = fn.parent;
  if (holder?.type === "VariableDeclarator") return nameOf(childOf(holder, "id"));
  if (holder?.type === "Property" || holder?.type === "MethodDefinition")
    return nameOf(childOf(holder, "key"));
  if (holder?.type === "TSTypeAnnotation" && holder.parent?.type === "TSPropertySignature") {
    return nameOf(childOf(holder.parent, "key"));
  }
  return undefined;
}

const upperFirst = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

/** Reports a boolean whose name lacks the prefix of § 7.6 (3). */
function checkBoolean(context: Context, node: Node, name: string | undefined): void {
  if (name === undefined || BOOLEAN_NAME.test(name)) return;
  context.report({
    node,
    message: `The boolean ${name} must start with is, has, can or should (07 Code style § 7.6 (3)).`,
  });
}

/** Whether a function is exported: `export function` or `export const name = () => …`. */
function isExported(fn: Node): boolean {
  if (fn.parent?.type === "ExportNamedDeclaration") return true;
  const declaration = fn.parent?.type === "VariableDeclarator" ? fn.parent.parent : undefined;
  return declaration?.parent?.type === "ExportNamedDeclaration";
}

/**
 * Reports a parameter of an exported function typed by an arguments interface that is not named after it. A
 * helper in the same file may take the arguments of the function it serves, so only exported functions are checked.
 */
function checkArgsParameter(context: Context, fn: Node): void {
  if (!isExported(fn)) return;
  const name = functionNameOf(fn);
  for (const parameter of childrenOf(fn, "params")) {
    const type = annotatedType(
      parameter.type === "AssignmentPattern" ? (childOf(parameter, "left") ?? parameter) : parameter,
    );
    const typeName = type?.type === "TSTypeReference" ? dottedNameOf(childOf(type, "typeName")) : undefined;
    if (typeName === undefined || !typeName.endsWith("Args") || name === undefined) continue;
    const wanted = `I${upperFirst(name)}Args`;
    if (typeName !== wanted) {
      context.report({
        node: parameter,
        message: `The arguments of ${name} must be typed by ${wanted}, not ${typeName} (07 Code style § 7.6 (1), § 7.9 (2)).`,
      });
    }
  }
}

/** Reports the parameters of a function whose written type is boolean. */
function checkBooleanParameters(context: Context, fn: Node): void {
  for (const parameter of childrenOf(fn, "params")) {
    const target =
      parameter.type === "AssignmentPattern" ? (childOf(parameter, "left") ?? parameter) : parameter;
    if (target.type !== "Identifier") continue;
    const isBoolean =
      isBooleanType(annotatedType(target)) ||
      (parameter.type === "AssignmentPattern" && isBooleanValue(childOf(parameter, "right")));
    if (isBoolean) checkBoolean(context, target, nameOf(target));
  }
}

/** Reports a declared interface or type alias whose name breaks § 7.6 (1). */
function checkTypeName(context: Context, node: Node): void {
  if (isAugmentation(node)) return;
  const name = nameOf(childOf(node, "id"));
  if (name === undefined) return;
  if (!I_NAME.test(name)) {
    context.report({ node, message: `The type ${name} must be named I<Name> (07 Code style § 7.6 (1)).` });
  } else if (node.type === "TSInterfaceDeclaration" && ARGS_SUFFIX.test(name)) {
    context.report({
      node,
      message: `Name the arguments interface ${name} I<Function>Args, or give a shared interface a name that is not one of arguments (07 Code style § 7.6 (1)).`,
    });
  }
}

const names = {
  create(context: Context) {
    const functionCheck = (fn: Node) => {
      checkArgsParameter(context, fn);
      checkBooleanParameters(context, fn);
    };
    return {
      TSInterfaceDeclaration: (node: Node) => checkTypeName(context, node),
      TSTypeAliasDeclaration: (node: Node) => checkTypeName(context, node),
      TSTypeParameter(node: Node) {
        const parent = node.parent?.type;
        if (parent === "TSMappedType" || parent === "TSInferType") return;
        const nameNode = childOf(node, "name");
        const name = nameOf(nameNode) ?? (typeof node["name"] === "string" ? node["name"] : undefined);
        if (name !== undefined && !T_NAME.test(name)) {
          context.report({
            node,
            message: `The type parameter ${name} must be named T<Name> (07 Code style § 7.6 (1)).`,
          });
        }
      },
      VariableDeclarator(node: Node) {
        const id = childOf(node, "id");
        const name = nameOf(id);
        if (id === undefined || name === undefined) return;
        const declaration = node.parent;
        const init = childOf(node, "init");
        if (declaration?.["kind"] === "const" && isModuleLevel(declaration) && isLiteralConstant(init)) {
          if (!UPPER_SNAKE.test(name)) {
            context.report({
              node: id,
              message: `The constant ${name} must be named in UPPER_SNAKE_CASE (07 Code style § 7.6 (1)).`,
            });
          }
          return;
        }
        if (isBooleanType(annotatedType(id)) || isBooleanValue(init)) checkBoolean(context, id, name);
      },
      FunctionDeclaration: functionCheck,
      FunctionExpression: functionCheck,
      ArrowFunctionExpression: functionCheck,
      TSFunctionType: (fn: Node) => checkBooleanParameters(context, fn),
      TSMethodSignature: (fn: Node) => checkBooleanParameters(context, fn),
      TSPropertySignature(node: Node) {
        if (isAugmentation(node) || !isBooleanType(annotatedType(node))) return;
        checkBoolean(context, node, nameOf(childOf(node, "key")));
      },
      Property(node: Node) {
        if (node["computed"] === true || !isZodBoolean(childOf(node, "value"))) return;
        const key = childOf(node, "key");
        const name = nameOf(key) ?? (typeof key?.["value"] === "string" ? key["value"] : undefined);
        checkBoolean(context, node, name);
      },
    };
  },
};

/** Whether a type alias is one of the kinds of § 7.7 (1). */
function isAllowedAlias(type: Node | undefined): boolean {
  if (type === undefined) return false;
  if (ALIAS_KINDS.has(type.type)) return true;
  if (type.type === "TSTypeOperator") {
    const operator = type["operator"];
    const operand = childOf(type, "typeAnnotation");
    return operator === "keyof" || (operator === "readonly" && operand?.type === "TSTupleType");
  }
  if (type.type !== "TSTypeReference") return false;
  const name = dottedNameOf(childOf(type, "typeName"));
  if (name !== undefined && MAPPED_OR_CONDITIONAL.has(name)) return true;
  const argument = childrenOf(childOf(type, "typeArguments") ?? type, "params")[0];
  const schema = argument?.type === "TSTypeQuery" ? dottedNameOf(childOf(argument, "exprName")) : undefined;
  return name === "z.infer" && schema !== undefined && schema.endsWith("Schema");
}

/** Whether a node lies in an interface or in the type of a parameter (§ 7.7 (3)). */
function isInInterfaceOrParameter(node: Node): boolean {
  let child = node;
  for (let current = node.parent; isNode(current); current = current.parent) {
    if (current.type === "TSInterfaceDeclaration") return !isAugmentation(current);
    if (SIGNATURES.has(current.type) && childrenOf(current, "params").includes(child)) return true;
    if (current.type === "TSTypeAliasDeclaration" || current.type === "Program") return false;
    child = current;
  }
  return false;
}

/** Whether an array or tuple type is wrapped in `readonly`. */
function isReadonlyArray(node: Node): boolean {
  return node.parent?.type === "TSTypeOperator" && node.parent["operator"] === "readonly";
}

/** Whether a file lies in a folder `interfaces/` of its `src/`. */
function isInInterfaces(filename: string): boolean {
  const path = filename.replaceAll("\\", "/");
  const index = path.lastIndexOf("/src/");
  return (
    index !== -1 &&
    path
      .slice(index + "/src/".length)
      .split("/")
      .slice(0, -1)
      .includes("interfaces")
  );
}

const types = {
  create(context: Context) {
    const isDeclarationFile = context.filename.endsWith(".d.ts");
    const inInterfaces = isInInterfaces(context.filename);
    const checkPlace = (node: Node) => {
      if (isDeclarationFile || inInterfaces || isAugmentation(node)) return;
      context.report({
        node,
        message: `Interfaces and type aliases lie in interfaces/ (07 Code style § 7.2 (2)).`,
      });
    };
    const checkArray = (node: Node) => {
      if (isReadonlyArray(node) || !isInInterfaceOrParameter(node)) return;
      context.report({
        node,
        message: `An array or tuple in an interface or a parameter must be readonly (07 Code style § 7.7 (3)).`,
      });
    };
    const checkMember = (node: Node) => {
      if (node["readonly"] === true || node.parent?.parent?.type !== "TSInterfaceDeclaration") return;
      if (isAugmentation(node)) return;
      context.report({
        node,
        message: `Every property of an interface must be readonly (07 Code style § 7.7 (3)).`,
      });
    };
    return {
      TSInterfaceDeclaration: checkPlace,
      TSTypeAliasDeclaration(node: Node) {
        checkPlace(node);
        if (isAugmentation(node) || isAllowedAlias(childOf(node, "typeAnnotation"))) return;
        context.report({
          node,
          message: `A type alias must be a union, intersection, mapped, conditional, template-literal, tuple or primitive type or z.infer of a schema; make it an interface (07 Code style § 7.7 (1)).`,
        });
      },
      TSPropertySignature: checkMember,
      TSIndexSignature: checkMember,
      TSArrayType: checkArray,
      TSTupleType: checkArray,
      TSTypeReference(node: Node) {
        if (dottedNameOf(childOf(node, "typeName")) !== "Array" || !isInInterfaceOrParameter(node)) return;
        context.report({
          node,
          message: `Use ReadonlyArray in an interface or a parameter (07 Code style § 7.7 (3)).`,
        });
      },
    };
  },
};

export { names, types };
