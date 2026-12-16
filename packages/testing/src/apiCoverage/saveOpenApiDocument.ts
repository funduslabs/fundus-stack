import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { threadId } from "node:worker_threads";
import { apiOperationsOf } from "./apiOperationsOf.ts";
import type { OpenApiDocument } from "./interfaces/OpenApiDocument.ts";
import type { OpenApiDocumentInput } from "./interfaces/OpenApiDocumentInput.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * Fetches `/_openapi.json` from the running service and keeps it in the
 * coverage folder (`openapi.json`), where the call recorder and the gate
 * read the operations and documented statuses of the build under test
 * (ADR G-0013 §3.1, §3.4). Call it once the service runs, before the first
 * request. Fails when the document cannot be read or an operation has no
 * `operationId`. Writes through a temporary file, so parallel Cucumber
 * workers never read a half-written document.
 */
export async function saveOpenApiDocument(input: OpenApiDocumentInput): Promise<void> {
  const response = await fetch(`http://127.0.0.1:${input.port}/_openapi.json`);
  if (!response.ok) throw new Error(`GET /_openapi.json answered ${response.status}.`);
  const document = (await response.json()) as OpenApiDocument;
  const operations = apiOperationsOf(document);
  if (!operations.isOk) throw new Error(operations.error.detail);
  mkdirSync(input.coverageDirectory, { recursive: true });
  const path = openApiDocumentPathOf(input.coverageDirectory);
  const temporaryPath = `${path}.${process.pid}.${threadId}.tmp`;
  writeFileSync(temporaryPath, `${JSON.stringify(document, null, 2)}\n`);
  renameSync(temporaryPath, path);
}
