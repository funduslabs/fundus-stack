import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkContractCoverage, resetCoverage } from "@fundusstack/testing";

/** A document with a tenant resource operation, a public one with a parameter and one that declares events. */
const document = {
  openapi: "3.1.0",
  paths: {
    "/notebooks/{id}": {
      get: {
        operationId: "getNotebook",
        security: [{ productJwt: [] }],
        responses: { "200": { description: "OK" } },
      },
      delete: {
        operationId: "deleteNotebook",
        security: [{ productJwt: [] }],
        "x-fundus-events": ["notes.notebook.deleted"],
        responses: { "204": { description: "Deleted" } },
      },
    },
    "/catalog/{id}": {
      get: { operationId: "getCatalogEntry", security: [], responses: { "200": { description: "OK" } } },
    },
  },
};

/** A coverage folder with the document and the given contract records. */
function coverageWith(records: { probes?: object[]; events?: object[] }): string {
  const directory = mkdtempSync(join(tmpdir(), "contract-"));
  writeFileSync(join(directory, "openapi.json"), JSON.stringify(document));
  mkdirSync(join(directory, "contract"));
  for (const kind of ["probes", "events"] as const) {
    const lines = (records[kind] ?? []).map((record) => `${JSON.stringify(record)}\n`).join("");
    writeFileSync(join(directory, "contract", `${kind}-1.ndjson`), lines);
  }
  return directory;
}

describe("the contract coverage", () => {
  it("passes when every tenant resource operation was probed and every declared event was written", () => {
    const directory = coverageWith({
      probes: [
        { operationId: "getNotebook", outcome: "not_found" },
        { operationId: "deleteNotebook", outcome: "not_found" },
      ],
      events: [
        { operationId: "deleteNotebook", declared: ["notes.notebook.deleted"], written: [] },
        {
          operationId: "deleteNotebook",
          declared: ["notes.notebook.deleted"],
          written: ["notes.notebook.deleted"],
        },
      ],
    });
    expect(checkContractCoverage({ coverageDirectory: directory }).hasPassed).toBe(true);
    const report = JSON.parse(readFileSync(join(directory, "contract-coverage.json"), "utf8"));
    expect(report).toMatchObject({
      unprobedOperations: [],
      probedOperations: ["deleteNotebook", "getNotebook"],
      operationsWithEvents: ["deleteNotebook"],
    });
  });

  it("fails on an operation no probe called and one that never wrote its events", () => {
    const directory = coverageWith({
      probes: [{ operationId: "getNotebook", outcome: "not_found" }],
      events: [{ operationId: "deleteNotebook", declared: ["notes.notebook.deleted"], written: [] }],
    });
    const gate = checkContractCoverage({ coverageDirectory: directory });
    expect(gate.hasPassed).toBe(false);
    expect(gate.report).toMatch(/not probed from another tenant: deleteNotebook/u);
    expect(gate.report).toMatch(/no outbox check saw a declared event: deleteNotebook/u);
  });

  it("fails when an operation that declares events answered 2xx but no outbox check was recorded", () => {
    const directory = coverageWith({
      probes: [
        { operationId: "getNotebook", outcome: "not_found" },
        { operationId: "deleteNotebook", outcome: "not_found" },
      ],
    });
    mkdirSync(join(directory, "api"));
    writeFileSync(
      join(directory, "api", "calls-1.ndjson"),
      `${JSON.stringify({ operationId: "deleteNotebook", method: "DELETE", path: "/notebooks/{id}", status: 204 })}\n`,
    );
    expect(checkContractCoverage({ coverageDirectory: directory }).hasPassed).toBe(false);
  });

  it("takes the service's choice of tenant resource operations", () => {
    const directory = coverageWith({ probes: [{ operationId: "getNotebook", outcome: "empty" }] });
    expect(
      checkContractCoverage({
        coverageDirectory: directory,
        isTenantResourceOperation: (operation) => operation.method === "GET" && operation.security.length > 0,
      }).hasPassed,
    ).toBe(true);
    expect(
      checkContractCoverage({
        coverageDirectory: directory,
        isTenantResourceOperation: (operation) => operation.path.startsWith("/catalog/"),
      }).hasPassed,
    ).toBe(false);
  });

  it("fails without a saved document, and resetCoverage removes the records", () => {
    const directory = coverageWith({ probes: [{ operationId: "getNotebook", outcome: "not_found" }] });
    resetCoverage(directory);
    expect(checkContractCoverage({ coverageDirectory: directory }).hasPassed).toBe(false);
  });
});
