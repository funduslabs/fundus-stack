import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { answerSecretResolution } from "./answerSecretResolution.ts";
import { listeningPortOf } from "./listeningPortOf.ts";
import type { IFakeSecretProvider } from "../interfaces/IFakeSecretProvider.ts";
import type { IStartFakeSecretProviderArgs } from "../interfaces/IStartFakeSecretProviderArgs.ts";
import type { IFakeSecretResolution } from "../interfaces/IFakeSecretResolution.ts";

/**
 * Starts a secret provider on 127.0.0.1 for a service's tests, holding
 * secrets in memory.
 *
 * ```ts
 * const provider = await startFakeSecretProvider({
 *   secrets: { [tenantId]: { "vault://kv/jira#token": "s3cret" } },
 * });
 * // configure the service with provider.address
 * ```
 *
 * @param input - The secrets it starts with, by tenant and reference; none when absent.
 * @returns The running provider with its address, the resolutions it served, and ways to change secrets and stop it.
 */
export async function startFakeSecretProvider(
  input: IStartFakeSecretProviderArgs = {},
): Promise<IFakeSecretProvider> {
  const secrets = new Map<string, string>();
  for (const [tenantId, ofTenant] of Object.entries(input.secrets ?? {})) {
    for (const [reference, secret] of Object.entries(ofTenant)) {
      secrets.set(JSON.stringify([tenantId, reference]), secret);
    }
  }
  const resolutions: IFakeSecretResolution[] = [];
  const server = createServer((request, response) =>
    serve({ request, response, secrets, recordResolution: (resolution) => resolutions.push(resolution) }),
  );
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    address: `http://127.0.0.1:${listeningPortOf(server)}`,
    resolutions,
    setSecret: ({ tenantId, reference, secret }) => {
      secrets.set(JSON.stringify([tenantId, reference]), secret);
    },
    removeSecret: ({ tenantId, reference }) => {
      secrets.delete(JSON.stringify([tenantId, reference]));
    },
    stop: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error === undefined ? resolve() : reject(error)));
        server.closeAllConnections();
      }),
  };
}

/** Answers one request once its body is read: `POST /secret-resolutions`, `404` for anything else. */
function serve(exchange: {
  readonly request: IncomingMessage;
  readonly response: ServerResponse;
  readonly secrets: ReadonlyMap<string, string>;
  readonly recordResolution: (resolution: IFakeSecretResolution) => void;
}): void {
  const { request, response } = exchange;
  const chunks: Buffer[] = [];
  request.on("data", (chunk: Buffer) => chunks.push(chunk));
  request.on("end", () => {
    if (request.method !== "POST" || request.url !== "/secret-resolutions") {
      response.writeHead(404).end();
      return;
    }
    const answer = answerSecretResolution({
      authorization: request.headers.authorization,
      text: Buffer.concat(chunks).toString("utf8"),
      secrets: exchange.secrets,
      recordResolution: exchange.recordResolution,
    });
    response
      .writeHead(answer.status, {
        "content-type": "application/vnd.api+json",
        "cache-control": "no-store",
      })
      .end(JSON.stringify(answer.body));
  });
}
