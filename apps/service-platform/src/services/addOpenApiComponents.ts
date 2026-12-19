import shared from "../../openapi/components.json" with { type: "json" };

/**
 * The OpenAPI document with the components every operation refers to
 * (`$ref: "#/components/..."`) and the root `x-fundus-events`, both kept in
 * `openapi/components.json` rather than in the metadata of a route. Any
 * other value is returned as it is.
 *
 * @param document - The OpenAPI document generated from the route metadata.
 * @returns The document with the shared components, or the value unchanged when it is no object.
 */
export function addOpenApiComponents(document: unknown): unknown {
  if (typeof document !== "object" || document === null) return document;
  return { ...document, components: shared.components, "x-fundus-events": shared["x-fundus-events"] };
}
