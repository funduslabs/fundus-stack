import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { IFakeSecretResolution } from "../interfaces/IFakeSecretResolution.ts";
import type { IFakeSecretSource } from "../interfaces/IFakeSecretSource.ts";
import type { ISecretSourceAnswer } from "../interfaces/ISecretSourceAnswer.ts";
import type { IStartFakeSecretSourceArgs } from "../interfaces/IStartFakeSecretSourceArgs.ts";
import { answerSecretSource } from "./answerSecretSource.ts";
import { createFakeSecretStore } from "./createFakeSecretStore.ts";
import { fakeSecretKeyOf } from "./fakeSecretKeyOf.ts";
import { listeningPortOf } from "./listeningPortOf.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/**
 * Starts a secret source on 127.0.0.1 that holds fixed secrets in memory,
 * for tests of the platform and as a reference for people who build a
 * source: it implements every operation of the contract
 * (`secretSource.v1.json` of `@fundusstack/server-sdk/secrets`) but verifies no
 * signature. A full path that is no path and name of the contract throws.
 *
 * ```ts
 * const source = await startFakeSecretSource({
 *   secrets: { [tenantId]: { "/payments/db/DB_PASSWORD": "s3cret" } },
 * });
 * // register source.url; sign its tokens with aud source.url
 * ```
 *
 * @param input - The secrets it starts with, by tenant and full path, none when absent, and the `aud` it expects.
 * @returns The running source with its URL, the entries it resolved, and ways to change it and stop it.
 */
export async function startFakeSecretSource(
  input: IStartFakeSecretSourceArgs = {},
): Promise<IFakeSecretSource> {
  const store = createFakeSecretStore();
  for (const [tenantId, ofTenant] of Object.entries(input.secrets ?? {})) {
    for (const [key, value] of Object.entries(ofTenant))
      store.set(tenantId, valueOrThrow(fakeSecretKeyOf(key)), value);
  }
  const resolutions: IFakeSecretResolution[] = [];
  const state = { isAvailable: true, url: "" };
  const server = createServer((request, response) =>
    serve(request, response, (exchange) =>
      answerSecretSource({
        ...exchange,
        audience: input.url ?? state.url,
        isAvailable: state.isAvailable,
        secrets: store.secrets,
        recordResolution: (resolution) => resolutions.push(resolution),
      }),
    ),
  );
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  state.url = `http://127.0.0.1:${listeningPortOf(server)}`;
  return {
    url: state.url,
    resolutions,
    setSecret: ({ tenantId, path, name, value }) => store.set(tenantId, keyOf(path, name), value),
    removeSecret: ({ tenantId, path, name }) => store.remove(tenantId, keyOf(path, name)),
    setAvailable: (isAvailable) => {
      state.isAvailable = isAvailable;
    },
    stop: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error === undefined ? resolve() : reject(error)));
        server.closeAllConnections();
      }),
  };
}

/** The checked full path of a secret; a malformed one throws, as a fixture fails its test. */
function keyOf(path: string, name: string): string {
  return valueOrThrow(fakeSecretKeyOf(`${path === "/" ? "" : path}/${name}`));
}

/** Answers one request once its body is read. */
function serve(
  request: IncomingMessage,
  response: ServerResponse,
  answer: (exchange: {
    readonly method: string;
    readonly target: string;
    readonly authorization: string | undefined;
    readonly text: string;
  }) => ISecretSourceAnswer,
): void {
  const chunks: Buffer[] = [];
  request.on("data", (chunk: Buffer) => chunks.push(chunk));
  request.on("end", () => {
    const answered = answer({
      method: request.method ?? "GET",
      target: request.url ?? "/",
      authorization: request.headers.authorization,
      text: Buffer.concat(chunks).toString("utf8"),
    });
    response
      .writeHead(answered.status, { ...answered.headers, "content-type": "application/vnd.api+json" })
      .end(JSON.stringify(answered.body));
  });
}
