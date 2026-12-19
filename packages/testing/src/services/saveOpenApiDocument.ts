import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { threadId } from "node:worker_threads";
import { apiOperationsOf } from "./apiOperationsOf.ts";
import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import type { ISaveOpenApiDocumentArgs } from "../interfaces/ISaveOpenApiDocumentArgs.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * Fetches `/_openapi.json` (or `path`, at `host`) from the running service and keeps it in the
 * coverage folder (`openapi.json`), where the call recorder and the gate
 * read the operations and documented statuses of the build under test.
 * Call it once the service runs, before the first request. Fails when the
 * document cannot be read or an operation has no `operationId`. Writes
 * through a temporary file, so parallel Cucumber workers never read a
 * half-written document.
 *
 * @param input - The service's port, optional `Host` and path, and the coverage folder to write into.
 */
export async function saveOpenApiDocument(input: ISaveOpenApiDocumentArgs): Promise<void> {
  const path = input.path ?? "/_openapi.json";
  const answer = await getJson({ port: input.port, path, host: input.host ?? `127.0.0.1:${input.port}` });
  if (answer.status !== 200) throw new Error(`GET ${path} answered ${answer.status}.`);
  const document = answer.body as IOpenApiDocument;
  const operations = apiOperationsOf(document);
  if (!operations.isOk) throw new Error(operations.error.detail);
  mkdirSync(input.coverageDirectory, { recursive: true });
  const documentPath = openApiDocumentPathOf(input.coverageDirectory);
  const temporaryPath = `${documentPath}.${process.pid}.${threadId}.tmp`;
  writeFileSync(temporaryPath, `${JSON.stringify(document, null, 2)}\n`);
  renameSync(temporaryPath, documentPath);
}

/** `GET` of a JSON document on 127.0.0.1 with a `Host` of its own, which `fetch` would replace. */
function getJson(input: {
  readonly port: number;
  readonly path: string;
  readonly host: string;
}): Promise<{ readonly status: number; readonly body: unknown }> {
  return new Promise((resolve, reject) => {
    const outgoing = request(
      { host: "127.0.0.1", port: input.port, path: input.path, headers: { host: input.host } },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("error", reject);
        response.on("end", () => {
          const status = response.statusCode ?? 0;
          try {
            resolve({
              status,
              body: status === 200 ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : undefined,
            });
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    outgoing.on("error", reject);
    outgoing.end();
  });
}
