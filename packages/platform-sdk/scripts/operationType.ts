/**
 * @file The types of parameters, request bodies, responses and headers, in the
 * shape `openapi-fetch` reads.
 */
import type { Header, Operation, Parameter, RequestBody, Response, Schema } from "./openApiDocument.ts";
import { documentationOf, typeOfSchema } from "./schemaType.ts";
import { objectOf, propertyName, referenceOf } from "./typeSyntax.ts";

export interface DocumentContext {
  readonly schemas: Record<string, Schema>;
  readonly parameters: Record<string, Parameter>;
  readonly requestBodies: Record<string, RequestBody>;
}

function typeIn(schema: Schema, context: DocumentContext, isRequest: boolean): string {
  return typeOfSchema(schema, { schemas: context.schemas, isRequest });
}

export function parameterType(parameter: Parameter, context: DocumentContext): string {
  return parameter.schema ? typeIn(parameter.schema, context, true) : "string";
}

export function resolveParameter(parameter: Parameter, context: DocumentContext): Parameter {
  const name = parameter.$ref?.split("/").at(-1);
  return name === undefined ? parameter : (context.parameters[name] ?? parameter);
}

/** The `parameters` member: one object per place a parameter may be. */
export function parametersMember(parameters: readonly Parameter[], context: DocumentContext): string {
  const places = ["query", "header", "path", "cookie"].map((place) => {
    let isOptional = true;
    const members = parameters.flatMap((original) => {
      const parameter = resolveParameter(original, context);
      if (parameter.in !== place) return [];
      const isRequired = place === "path" || parameter.required === true;
      isOptional &&= !isRequired;
      const type = original.$ref ? referenceOf(original.$ref) : parameterType(parameter, context);
      const name = `${propertyName(parameter.name)}${isRequired ? "" : "?"}`;
      return [`${documentationOf(parameter)}${name}: ${type};`];
    });
    return `${place}${isOptional ? "?" : ""}: ${members.length ? objectOf(members) : "never"};`;
  });
  return `parameters: ${objectOf(places)};`;
}

export function requestBodyType(body: RequestBody, context: DocumentContext): string {
  const media = Object.entries(body.content ?? {}).map(([type, { schema }]) => {
    return `${propertyName(type)}: ${schema ? typeIn(schema, context, true) : "unknown"};`;
  });
  return objectOf([`content: ${objectOf(media.length ? media : ['"*/*"?: never;'])};`]);
}

export function headerType(header: Header, context: DocumentContext): string {
  return header.schema ? typeIn(header.schema, context, false) : "unknown";
}

export function responseType(response: Response, context: DocumentContext): string {
  const headers = Object.entries(response.headers ?? {}).map(([name, header]) => {
    const isOptional = !header.$ref && !header.required;
    const type = header.$ref ? referenceOf(header.$ref) : headerType(header, context);
    return `${documentationOf(header)}${propertyName(name)}${isOptional ? "?" : ""}: ${type};`;
  });
  const media = Object.entries(response.content ?? {}).map(([type, { schema }]) => {
    return `${propertyName(type)}: ${schema ? typeIn(schema, context, false) : "unknown"};`;
  });
  return objectOf([
    `headers: ${objectOf([...headers, "[name: string]: unknown;"])};`,
    media.length ? `content: ${objectOf(media)};` : "content?: never;",
  ]);
}

/** The members of one entry of `operations`. */
export function operationType(operation: Operation, context: DocumentContext): string {
  const body = operation.requestBody;
  let requestBody = "requestBody?: never;";
  if (body) {
    const isRequired = body.$ref
      ? context.requestBodies[body.$ref.split("/").at(-1) ?? ""]?.required
      : body.required;
    const type = body.$ref ? referenceOf(body.$ref) : requestBodyType(body, context);
    requestBody = `${documentationOf(body)}requestBody${isRequired ? "" : "?"}: ${type};`;
  }
  const responses = Object.entries(operation.responses ?? {}).map(([status, response]) => {
    const type = response.$ref ? referenceOf(response.$ref) : responseType(response, context);
    return `${documentationOf(response)}${propertyName(status)}: ${type};`;
  });
  return objectOf([
    parametersMember(operation.parameters ?? [], context),
    requestBody,
    `responses: ${responses.length ? objectOf(responses) : "never"};`,
  ]);
}
