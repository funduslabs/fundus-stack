/**
 * @file The secret source of the service tests (policy 06 § 6.3 (10)): the
 * fake source of `@fundusstack/testing-sdk`, which implements the contract
 * `secretSource.v1.json`, behind a server that a container of the run's
 * network serves on `PORT`. `startSecretSourceServer` bundles it and runs
 * it in a Node.js container. Requests are passed on, except those below:
 *
 * - `/incompatible/…` is a source of version 2 of the contract, and
 *   `/unauthorized/…` one that refuses every token;
 * - the path `/odd` holds a secret and a folder whose names no reference
 *   can hold, which the fake source has no way to store.
 *
 * `CONTROL_PORT` takes the changes of a scenario: `POST /secrets`,
 * `/removals` and `/availability`, each with the argument of the fake
 * source's method as JSON. `GET /resolutions` answers what it resolved, and
 * `GET /requests` how many requests reached it.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { startFakeSecretSource } from "@fundusstack/testing-sdk/fakes";

const MEDIA_TYPE = "application/vnd.api+json";
const url = process.env.SOURCE_URL ?? "";
const source = await startFakeSecretSource({ url });

/** The body of a request as text. */
async function textOf(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

/** Answers with JSON. */
function answer(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": MEDIA_TYPE }).end(JSON.stringify(body));
}

/** An entry whose name no reference can hold. */
function oddEntryOf(kind: "secret" | "folder", name: string): Record<string, unknown> {
  return { type: "secret-entries", id: name, attributes: { kind, name }, meta: { page: { cursor: name } } };
}

/** The answers the fake source cannot give, by the start of the request. */
function ownAnswerOf(target: string): { readonly status: number; readonly body: unknown } | undefined {
  if (target.startsWith("/incompatible/")) {
    return { status: 200, body: { meta: { status: "ok", contractVersion: "2.0.0" } } };
  }
  if (target.startsWith("/unauthorized/")) return { status: 401, body: { errors: [] } };
  if (new URL(target, "http://source").searchParams.get("filter[path]") !== "/odd") return undefined;
  const data = [oddEntryOf("secret", "db-password"), oddEntryOf("folder", "my folder")];
  return { status: 200, body: { data, links: { next: null } } };
}

/** How many requests reached the source. */
let requests = 0;

createServer((request, response) => {
  requests += 1;
  void (async () => {
    const own = ownAnswerOf(request.url ?? "/");
    if (own !== undefined) return answer(response, own.status, own.body);
    const body = await textOf(request);
    const passed = await fetch(`${source.url}${request.url ?? "/"}`, {
      method: request.method ?? "GET",
      headers: { authorization: request.headers.authorization ?? "", "content-type": MEDIA_TYPE },
      ...(body === "" ? {} : { body }),
    });
    return answer(response, passed.status, await passed.json());
  })();
}).listen(Number(process.env.PORT));

createServer((request, response) => {
  void (async () => {
    if (request.url === "/requests") return answer(response, 200, requests);
    if (request.method === "GET") return answer(response, 200, source.resolutions);
    const input = JSON.parse(await textOf(request));
    if (request.url === "/secrets") source.setSecret(input);
    else if (request.url === "/removals") source.removeSecret(input);
    else source.setAvailable(input);
    return answer(response, 200, {});
  })();
}).listen(Number(process.env.CONTROL_PORT));
