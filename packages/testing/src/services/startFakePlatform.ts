import { createServer, type Server } from "node:http";
import { schemaFragmentProblemOf, writeSchema } from "@fundusstack/server-sdk/spicedb";
import { type IFundusManifest, namespaceOf, validateManifest } from "@fundusstack/platform-sdk/manifest";
import type { IFakePlatform } from "../interfaces/IFakePlatform.ts";
import type { IStartFakePlatformArgs } from "../interfaces/IStartFakePlatformArgs.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import { createFakePlatform } from "./createFakePlatform.ts";
import { createFakeSigner } from "./createFakeSigner.ts";
import { createWriteQueue } from "./createWriteQueue.ts";
import { fakePlatformSchemaOf } from "./fakePlatformSchemaOf.ts";
import { listeningPortOf } from "./listeningPortOf.ts";
import { productPrincipalsOf } from "./productPrincipalsOf.ts";
import { routeFakeRequest } from "./routeFakeRequest.ts";
import { startSpiceDb } from "./startSpiceDb.ts";
import { touchRelationships } from "./touchRelationships.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/**
 * Starts the fake platform for one product's black-box tests: an HTTP
 * server on 127.0.0.1 that plays the platform as the product sees it, with
 * one issuer for every tenant, backed by a real SpiceDB with the base
 * schema and the product's fragment. It serves the JWKS, the client
 * credentials and token exchange grants of the product, the authorisation
 * API (`/authz/*`), `POST /events` (recorded for assertions), the deletion
 * confirmations (`startDeletion`), and the proxy for `/api/<slug>/…`, which
 * answers `404` for an organisation that has not enabled the product,
 * checks permissions and forwards to the product with a fresh product JWT.
 * The manifest and its SpiceDB fragment must be valid, as the platform demands.
 * It listens only once it can answer; until then a connection is refused.
 *
 * @param input - The product's manifest and client secret, its URL, and an optional SpiceDB and port.
 * @returns The running fake platform: its URL and issuer, what the steps set up and read, and `stop`.
 */
export async function startFakePlatform(input: IStartFakePlatformArgs): Promise<IFakePlatform> {
  const { manifest, namespace } = checkedManifestOf(input.manifest);
  const ownSpiceDb = input.spiceDb === undefined ? await startSpiceDb() : undefined;
  const spiceDb = input.spiceDb ?? ownSpiceDb?.endpoint;
  if (spiceDb === undefined) throw new Error("No SpiceDB.");
  const productPrincipals = productPrincipalsOf(manifest.slug);
  valueOrThrow(await writeSchema({ spiceDb }, fakePlatformSchemaOf(manifest, namespace)));
  valueOrThrow(await touchRelationships({ spiceDb }, productPrincipals));
  // The issuer has the port, which is known once the server listens; the signer reads it at each use.
  let issuer = "";
  const signer = await createFakeSigner(() => issuer);
  // Last, and nothing is awaited afterwards: whoever knows the port, such as a service of another run, may ask at once.
  const { server, port, url } = await startListening(input.port ?? 0);
  issuer = `${url}/`;
  let productUrl = input.productUrl;
  const state: IFakePlatformState = {
    spiceDb,
    manifest,
    namespace,
    clientSecret: input.clientSecret,
    issuer,
    productUrl: () => productUrl,
    signer,
    ...emptyRecords(),
  };
  serveRequests(server, state);
  const setProductUrl = (next: string): void => {
    productUrl = next;
  };
  return createFakePlatform({
    state,
    server,
    port,
    url,
    spiceDb,
    ownSpiceDb,
    productPrincipals,
    setProductUrl,
  });
}

/** An HTTP server on 127.0.0.1 that listens but serves nothing yet; port `0` takes a free one. */
async function startListening(
  wanted: number,
): Promise<{ readonly server: Server; readonly port: number; readonly url: string }> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(wanted, "127.0.0.1", resolve));
  const port = listeningPortOf(server);
  return { server, port, url: `http://127.0.0.1:${port}` };
}

/** Routes every request that reaches the server, with the state of the fake platform. */
function serveRequests(server: Server, state: IFakePlatformState): void {
  server.on("request", (request, response) => {
    void routeFakeRequest({
      state,
      request,
      response,
      url: new URL(request.url ?? "/", `http://${request.headers.host ?? "127.0.0.1"}`),
    });
  });
}

/** The validated manifest and its namespace; throws for an invalid manifest or SpiceDB fragment. */
function checkedManifestOf(input: unknown): {
  readonly manifest: IFundusManifest;
  readonly namespace: string;
} {
  const validated = validateManifest(input);
  if (!validated.isOk) throw validated.error;
  const manifest = validated.value;
  const namespace = namespaceOf(manifest.slug);
  const problem = schemaFragmentProblemOf({ namespace, fragment: manifest.schema });
  if (problem !== undefined)
    throw new Error(`The SpiceDB fragment of ${manifest.slug} is invalid: ${problem}`);
  return { manifest, namespace };
}

/** The empty records of a new fake platform: organisations, principals, tokens, writes and events. */
function emptyRecords(): Pick<
  IFakePlatformState,
  | "tenants"
  | "principals"
  | "tokens"
  | "idempotentWrites"
  | "writeQueue"
  | "events"
  | "serviceAccounts"
  | "certificateAuthorities"
> {
  return {
    tenants: new Map(),
    principals: new Map(),
    tokens: new Map(),
    idempotentWrites: new Map(),
    writeQueue: createWriteQueue(),
    events: new Map(),
    serviceAccounts: new Map(),
    certificateAuthorities: new Map(),
  };
}
