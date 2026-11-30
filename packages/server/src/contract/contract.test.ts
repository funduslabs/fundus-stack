import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generateContract } from "./index.ts";

/** A minimal OpenAPI document with one operation and one component schema. */
const DOCUMENT = `
openapi: 3.1.0
info: { title: Demo, version: 1.0.0 }
servers:
  - url: "https://{tenantHost}/api/demo/v1"
    variables: { tenantHost: { default: acme.demo.test } }
security: []
paths:
  /things/{id}:
    get:
      operationId: getThing
      summary: Read a thing.
      tags: [things]
      x-fundus-permission: member
      parameters:
        - { name: id, in: path, required: true, schema: { type: string, pattern: "^thg_" } }
      responses:
        "200":
          description: The thing.
          content:
            application/vnd.api+json:
              schema: { $ref: "#/components/schemas/Thing" }
components:
  securitySchemes:
    bearerToken: { type: http, scheme: bearer }
  schemas:
    Thing:
      type: object
      required: [id]
      properties:
        id: { type: string }
        name: { type: string, maxLength: 10 }
`;

/** Writes the document into a fresh folder and generates the contract next to it. */
function generate(document: string): { readonly output: string; readonly count: number } {
  const folder = mkdtempSync(join(tmpdir(), "fundus-contract-"));
  const documentPath = join(folder, "v1.yaml");
  writeFileSync(documentPath, document);
  const output = join(folder, "generated");
  const count = generateContract({ documentPath, outputDirectory: output, header: "Generated for a test." });
  return { output, count };
}

describe("generateContract", () => {
  it("writes the schemas, their types and the route table", () => {
    const { output, count } = generate(DOCUMENT);
    expect(count).toBeGreaterThanOrEqual(4);
    const operations = readFileSync(join(output, "operations.ts"), "utf8");
    expect(operations).toContain('import type { OperationDefinition } from "@fundusstack/server";');
    expect(operations).toContain("getThing: {");
    expect(operations).toContain("satisfies Record<string, OperationDefinition>");
    const schema = readFileSync(join(output, "schemas", "thingSchema.ts"), "utf8");
    expect(schema).toContain("Generated for a test.");
    expect(schema).toContain("z.string().max(10)");
    expect(readFileSync(join(output, "interfaces", "OperationId.ts"), "utf8")).toContain(
      "export type OperationId = keyof typeof operations;",
    );
  });

  it("stops on a construct it does not support", () => {
    expect(() =>
      generate(DOCUMENT.replace("maxLength: 10", "maxLength: 10, contentEncoding: base64")),
    ).toThrow(/generateContract: .*#\/components\/schemas\/Thing/u);
  });
});
