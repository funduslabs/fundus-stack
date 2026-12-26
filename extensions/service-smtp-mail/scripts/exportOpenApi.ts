/**
 * @file Writes the snapshot `openapi/v1.json`: starts the built service
 * (`pnpm build` first) with a configuration whose mail server cannot be
 * reached (`/_openapi.json` does not need it) and its Prometheus endpoint on a
 * free port of the loopback, fetches `/_openapi.json` (with the components of
 * `openapi/components.json`) and stops the service. The snapshot drops Nitro's
 * own paths (every path starting with `/_`); every other path is a route of
 * the service, so one without metadata fails below. The export replaces the
 * local server Nitro puts at the top with the internal service address, sorts
 * paths and component names, and fails when an operation lacks an
 * `operationId`, a tag or `x-fundus-permission`, or an `operationId` is used
 * twice. Run with `pnpm openapi:export` (which also formats the file);
 * `pnpm openapi:check` fails when the committed file differs.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/** Directory of the service (`extensions/service-smtp-mail`). */
const serviceDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The snapshot this script writes. */
const snapshotFile = join(serviceDirectory, "openapi", "v1.json");

/** How long the service may take to answer `/_openapi.json`. */
const START_TIMEOUT_MS = 30_000;

/** HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

/** A host and port nothing listens on: the service starts, and nothing connects there while the document is read. */
const UNREACHABLE_HOST = "127.0.0.1";
const UNREACHABLE_PORT = 1;

/** The top-level server of the snapshot instead of Nitro's local one: the internal service address. */
const SERVERS = [
  { url: "http://{serviceHost}", variables: { serviceHost: { default: "service-smtp-mail:3000" } } },
];

/** The parts of `/_openapi.json` the export reads and changes. */
interface OpenApiDocument {
  /** Operations by path and method. */
  paths: Record<
    string,
    Record<string, { operationId?: string; tags?: string[]; "x-fundus-permission"?: string }>
  >;
  /** Shared components by kind and name. */
  components?: Record<string, Record<string, unknown>>;
  /** Other top-level keys, kept as they are. */
  [key: string]: unknown;
}

/** Returns a free TCP port on the loopback interface. */
async function findFreePort(): Promise<IResult<number, string>> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (address === null || typeof address === "string") return err("No free port found.");
  return ok(address.port);
}

/** Writes the configuration the service starts with and returns its path. */
function writeConfig(directory: string, prometheusPort: number): string {
  const file = join(directory, "fundus.config.yaml");
  const config = {
    extensions: {
      "smtp-mail": {
        logLevel: "error",
        // A key of zero bytes: nothing is signed or checked while the document is read.
        signingSecret: `whsec_${Buffer.alloc(24).toString("base64")}`,
        // Nothing connects to the mail server while the document is read.
        smtp: { host: UNREACHABLE_HOST, port: UNREACHABLE_PORT },
        telemetry: { prometheus: { host: "127.0.0.1", port: prometheusPort } },
      },
    },
  };
  // JSON is YAML.
  writeFileSync(file, JSON.stringify(config));
  return file;
}

/** Fetches `/_openapi.json` until the service answers it or the time is up. */
async function fetchDocument(port: number): Promise<IResult<OpenApiDocument, string>> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    // `fetch` rejects while the service is not listening yet.
    const read = await attempt(async () => {
      const response = await fetch(`http://127.0.0.1:${port}/_openapi.json`);
      return response.ok ? ((await response.json()) as OpenApiDocument) : undefined;
    });
    if (read.isOk && read.value !== undefined) return ok(read.value);
    await delay(200);
  }
  return err(`The service did not answer /_openapi.json within ${START_TIMEOUT_MS} ms.`);
}

/** Starts the built service, fetches its document and stops it again. */
async function readServiceDocument(): Promise<IResult<OpenApiDocument, string>> {
  const port = await findFreePort();
  if (!port.isOk) return port;
  const prometheusPort = await findFreePort();
  if (!prometheusPort.isOk) return prometheusPort;
  const directory = mkdtempSync(join(tmpdir(), "fundus-openapi-export-"));
  const child = spawn(process.execPath, [join(serviceDirectory, ".output", "server", "index.mjs")], {
    cwd: serviceDirectory,
    stdio: "ignore",
    env: {
      ...process.env,
      FUNDUS_CONFIG: writeConfig(directory, prometheusPort.value),
      HOST: "127.0.0.1",
      PORT: String(port.value),
    },
  });
  const document = await Promise.race([
    fetchDocument(port.value),
    new Promise<IResult<never, string>>((resolve) => {
      child.once("exit", (code) => resolve(err(`The service exited early (code ${code}).`)));
    }),
  ]);
  child.kill("SIGKILL");
  rmSync(directory, { recursive: true, force: true });
  return document;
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

/** Problems that fail the export: operations without `operationId` or tag, duplicate ids. */
function findProblems(paths: OpenApiDocument["paths"]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const [path, item] of Object.entries(paths)) {
    for (const method of METHODS.filter((name) => item[name] !== undefined)) {
      const { operationId, tags } = item[method] ?? {};
      const name = `${method.toUpperCase()} ${path}`;
      if (operationId === undefined) problems.push(`${name} has no operationId.`);
      else if (seen.has(operationId)) problems.push(`${name}: operationId ${operationId} is used twice.`);
      else seen.add(operationId);
      if (tags === undefined || tags.length === 0) problems.push(`${name} has no tag.`);
      if (item[method]?.["x-fundus-permission"] === undefined)
        problems.push(`${name} has no x-fundus-permission.`);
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

const served = await readServiceDocument();
if (!served.isOk) {
  console.error(`exportOpenApi: ${served.error}`);
  process.exit(1);
}
const snapshot = toSnapshot(served.value);
const problems = findProblems(snapshot.paths);
if (problems.length > 0) {
  console.error(["exportOpenApi: the route metadata is incomplete:", ...problems].join("\n  "));
  process.exit(1);
}
writeFileSync(snapshotFile, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`exportOpenApi: wrote ${Object.keys(snapshot.paths).length} paths to openapi/v1.json`);
