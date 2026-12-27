import { strictEqual } from "node:assert";
import { describe, it } from "node:test";
import { findDocument } from "./openApi.ts";

const contract = "packages/mail/openapi/mailService.v1.json";

void describe("findDocument", () => {
  void it("finds a document at its path", () => {
    strictEqual(findDocument(["README.md", contract], contract), contract);
  });

  void it("finds a contract that moved to another package", () => {
    const moved = "packages/server-sdk/openapi/mailService.v1.json";
    strictEqual(findDocument(["packages/server-sdk/openapi/other.v1.json", moved], contract), moved);
  });

  void it("finds nothing for a deleted contract, and never the document of another service", () => {
    strictEqual(findDocument(["packages/server-sdk/openapi/other.v1.json"], contract), undefined);
    strictEqual(findDocument(["apps/b/openapi/v1.json"], "apps/a/openapi/v1.json"), undefined);
  });
});
