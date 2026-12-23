/**
 * @file Writes the snapshot `openapi/v1.json`: starts the
 * built service (`pnpm build` first) with a configuration whose PostgreSQL,
 * SpiceDB and Valkey cannot be reached (`/_openapi.json` needs none of
 * them), fetches `/_openapi.json` (with the components of
 * `openapi/components.json`) and stops the service. The snapshot drops
 * Nitro's own paths (every path starting with `/_`); every other path is a route of the service, so one without
 * metadata fails below. The proxy to the products (`/api/<slug>/…`) is a
 * Nitro middleware, not a route, and so not in the document. The export
 * replaces the local server Nitro puts at the top with the tenant host,
 * sorts paths and
 * component names, and fails when an operation lacks an `operationId` or a
 * tag, an `operationId` is used twice, or `x-fundus-protocol` is wrong or
 * missing, `x-fundus-permission` is not of a form of policy 08 § 8.5 (3), or
 * the root `x-fundus-events` lacks a type an operation publishes, a list
 * lacks `page[size]`, `page[after]` or `page[before]` or a single resource
 * its `ETag` (policy 08 § 8.9), or a `PATCH` or `DELETE` of a single resource
 * does not require `If-Match` with `412`, unless it ends access and says so
 * with `x-fundus-ends-access` (§ 8.10 (4), § 8.5 (7)), or a path, segment,
 * path parameter or `operationId` breaks § 8.2 (1), § 8.5 (1) or § 8.6 (1)
 * and (4) (`findPathProblems`). Run with `pnpm openapi:export`
 * (which also formats the file); `pnpm openapi:check` fails when the
 * committed file differs.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { findPathProblems, type PathOfOperation } from "./findPathProblems.ts";
import { findEventProblems, type EventsOfOperation } from "./findEventProblems.ts";
import { findPermissionProblems, type PermissionOfOperation } from "./findPermissionProblems.ts";
import { findCredentialProblems, type CredentialOfOperation } from "./findCredentialProblems.ts";
import { findProtocolProblems, type FormatOfOperation } from "./findProtocolProblems.ts";
import { findReadProblems, type Components, type ReadOfOperation } from "./findReadProblems.ts";
import { findWriteProblems, type WriteOfOperation } from "./findWriteProblems.ts";

/** Directory of the service (`apps/service-platform`). */
const serviceDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The snapshot this script writes. */
const snapshotFile = join(serviceDirectory, "openapi", "v1.json");

/** How long the service may take to answer `/_openapi.json`. */
const START_TIMEOUT_MS = 30_000;

/** HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

/** An address nothing listens on: the service starts, but its connections fail and retry. */
const UNREACHABLE = "127.0.0.1:1";

/**
 * The top-level server of the snapshot instead of Nitro's local one. Every
 * operation states its own hosts (`https://{tenantHost}` or
 * `https://{operatorHost}`), and its path already holds the prefix such as
 * `/api/platform/v1`; the default is the tenant host.
 */
const SERVERS = [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }];

/** The parts of `/_openapi.json` the export reads and changes. */
interface OpenApiDocument {
  /** Operations by path and method. */
  paths: Record<
    string,
    Record<
      string,
      FormatOfOperation &
        PermissionOfOperation &
        CredentialOfOperation &
        EventsOfOperation &
        ReadOfOperation &
        WriteOfOperation &
        PathOfOperation & { operationId?: string; tags?: string[] }
    >
  >;
  /** Shared components by kind and name. */
  components?: Record<string, Record<string, unknown>>;
  /** Other top-level keys, kept as they are. */
  [key: string]: unknown;
}

/** Returns a free TCP port on the loopback interface. */
async function findFreePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (address === null || typeof address === "string") throw new Error("No free port found.");
  return address.port;
}

/** Writes the configuration the service starts with and returns its path. */
function writeConfig(directory: string): string {
  const file = join(directory, "fundus.config.yaml");
  // The service reads its master key at start; a key of zero bytes, since nothing is encrypted.
  const masterKeyFile = join(directory, "master-key");
  writeFileSync(masterKeyFile, Buffer.alloc(32).toString("base64"));
  const config = {
    platform: {
      logLevel: "error",
      database: { url: "${env:EXPORT_DATABASE_URL}", ownerUrl: "${env:EXPORT_DATABASE_URL}" },
      spiceDb: { url: `http://${UNREACHABLE}`, presharedKey: "${env:EXPORT_SPICEDB_KEY}" },
      keyManagement: { type: "file", active: "export", keys: { export: masterKeyFile } },
      valkey: { url: `redis://${UNREACHABLE}` },
      wayOut: { url: `http://${UNREACHABLE}` },
      mail: { service: { url: `http://${UNREACHABLE}`, secret: "${env:EXPORT_MAIL_SIGNING_SECRET}" } },
    },
  };
  // JSON is YAML.
  writeFileSync(file, JSON.stringify(config));
  return file;
}

/** Fetches `/_openapi.json` until the service answers it or the time is up. */
async function fetchDocument(port: number): Promise<OpenApiDocument> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/_openapi.json`);
      if (response.ok) return (await response.json()) as OpenApiDocument;
    } catch {
      // Not listening yet.
    }
    await delay(200);
  }
  throw new Error(`The service did not answer /_openapi.json within ${START_TIMEOUT_MS} ms.`);
}

/** Starts the built service, fetches its document and stops it again. */
async function readServiceDocument(): Promise<OpenApiDocument> {
  const directory = mkdtempSync(join(tmpdir(), "fundus-openapi-export-"));
  const port = await findFreePort();
  const child = spawn(process.execPath, [join(serviceDirectory, ".output", "server", "index.mjs")], {
    cwd: serviceDirectory,
    stdio: "ignore",
    env: {
      ...process.env,
      FUNDUS_CONFIG: writeConfig(directory),
      EXPORT_DATABASE_URL: `postgres://export@${UNREACHABLE}/export`,
      EXPORT_SPICEDB_KEY: "unused",
      // A signing secret of zero bytes, since no mail is sent.
      EXPORT_MAIL_SIGNING_SECRET: `whsec_${Buffer.alloc(32).toString("base64")}`,
      HOST: "127.0.0.1",
      PORT: String(port),
    },
  });
  try {
    return await Promise.race([
      fetchDocument(port),
      new Promise<never>((_, reject) => {
        child.once("exit", (code) => reject(new Error(`The service exited early (code ${code}).`)));
      }),
    ]);
  } finally {
    child.kill("SIGKILL");
    rmSync(directory, { recursive: true, force: true });
  }
}

/** Orders two keys by code unit, independent of the locale. */
function compareKeys([left]: [string, unknown], [right]: [string, unknown]): number {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

/** Returns the object with its keys sorted. */
function sortKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(record).toSorted(compareKeys));
}

/** The paths of the snapshot: no `/_*` paths, sorted. */
function snapshotPaths(paths: OpenApiDocument["paths"]): OpenApiDocument["paths"] {
  return sortKeys(Object.fromEntries(Object.entries(paths).filter(([path]) => !path.startsWith("/_"))));
}

/**
 * Problems that fail the export: operations without `operationId` or tag,
 * duplicate ids, a wrong or missing `x-fundus-protocol`, a missing or
 * malformed `x-fundus-permission`, an `x-fundus-credential` on the wrong
 * operations, a list without the page parameters or a single resource
 * without `ETag`, and a `PATCH` or `DELETE` of a single resource without
 * `If-Match` and `412` that does not end access, and a wrong path, segment,
 * path parameter or verb of the `operationId`.
 */
function findProblems(paths: OpenApiDocument["paths"], components: Components): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const [path, item] of Object.entries(paths)) {
    for (const method of METHODS.filter((name) => item[name] !== undefined)) {
      const operation = item[method] ?? {};
      const { operationId, tags } = operation;
      const name = `${method.toUpperCase()} ${path}`;
      if (operationId === undefined) problems.push(`${name} has no operationId.`);
      else if (seen.has(operationId)) problems.push(`${name}: operationId ${operationId} is used twice.`);
      else seen.add(operationId);
      if (tags === undefined || tags.length === 0) problems.push(`${name} has no tag.`);
      problems.push(...findProtocolProblems(path, operation).map((problem) => `${name} ${problem}`));
      problems.push(...findPermissionProblems(operation).map((problem) => `${name} ${problem}`));
      problems.push(...findCredentialProblems(path, operation).map((problem) => `${name} ${problem}`));
      if (method === "get") {
        problems.push(...findReadProblems(operation, components).map((problem) => `${name} ${problem}`));
      }
      problems.push(
        ...findWriteProblems({ path, method, operation, read: item["get"] }, components).map(
          (problem) => `${name} ${problem}`,
        ),
      );
      problems.push(
        ...findPathProblems({ path, method, operation, read: item["get"] }, components).map(
          (problem) => `${name} ${problem}`,
        ),
      );
    }
  }
  return problems;
}

/** The snapshot of a document Nitro served. */
function toSnapshot(document: OpenApiDocument): OpenApiDocument {
  const { openapi, info, paths, components, ...rest } = document;
  return {
    openapi,
    info,
    servers: SERVERS,
    paths: snapshotPaths(paths),
    components: Object.fromEntries(
      Object.entries(components ?? {})
        .toSorted(compareKeys)
        .map(([kind, entries]) => [kind, sortKeys(entries)]),
    ),
    ...sortKeys(Object.fromEntries(Object.entries(rest).filter(([key]) => key !== "servers"))),
  };
}

const snapshot = toSnapshot(await readServiceDocument());
const problems = [
  ...findProblems(snapshot.paths, snapshot.components ?? {}),
  ...findEventProblems(
    snapshot["x-fundus-events"],
    new Map(
      Object.entries(snapshot.paths).flatMap(([path, item]) =>
        METHODS.flatMap((method) => {
          const operation = item[method];
          return operation === undefined ? [] : [[`${method.toUpperCase()} ${path}`, operation] as const];
        }),
      ),
    ),
  ),
];
if (problems.length > 0) {
  console.error(["exportOpenApi: the route metadata is incomplete:", ...problems].join("\n  "));
  process.exit(1);
}
writeFileSync(snapshotFile, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`exportOpenApi: wrote ${Object.keys(snapshot.paths).length} paths to openapi/v1.json`);
