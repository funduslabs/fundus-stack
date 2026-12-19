import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { objectMembersOf } from "./objectMembersOf.ts";

/**
 * The parts of a parsed OpenAPI document the coverage gate reads, without
 * validating it: a member of another type than an OpenAPI document gives it
 * counts as absent, as it adds no operation, requirement or component.
 *
 * @param value - The parsed OpenAPI document.
 * @returns Its path items, security requirements and shared components.
 */
export function openApiDocumentOf(value: unknown): IOpenApiDocument {
  if (!isJsonObject(value)) return {};
  const { paths, security, components } = value;
  return {
    ...(paths === undefined ? {} : { paths: objectMembersOf(paths) }),
    ...(Array.isArray(security) ? { security: security.filter(isJsonObject) } : {}),
    ...(components === undefined ? {} : { components: objectMembersOf(components) }),
  };
}
