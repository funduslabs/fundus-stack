import { CONTAINER_IMAGES, findFreePort } from "@fundusstack/testing-sdk/environment";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { GenericContainer, type StartedNetwork, Wait } from "testcontainers";
import packageJson from "../../../package.json" with { type: "json" };
import type { ProductRequest } from "../../stubs/interfaces/ProductRequest.ts";
import type { StubProduct } from "../../stubs/interfaces/StubProduct.ts";
import { verifyPlatformJwt } from "../../stubs/verifyPlatformJwt.ts";
import { EVENT_STREAM_IDLE_TIMEOUT_MS, FORWARD_TIMEOUT_MS } from "../service/startGateway.ts";
import { hostOf } from "../service/hostOf.ts";

/** The stub product's server, which the container runs. */
const SERVER_DIRECTORY = fileURLToPath(new URL("../../containers/stubProduct/", import.meta.url));

/** Port of the stub product in its container. */
const PORT = 8443;

/** Port of its control API in the container, published for the test. */
const CONTROL_PORT = 8081;

/** Name of the stub product on the run's network. */
const NAME = "stub-product";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/** A recorded request, its platform JWT verified once `verified` is set. */
interface Entry {
  request: ProductRequest;
  verified: boolean;
}

/**
 * Starts the stub product (`test/containers/stubProduct/server.ts`, policy
 * 06 § 6.3 (10)) in a container on the run's network, at
 * `https://stub-product.test.internal:8443` with the run's product
 * certificate, the build of the sample remote copied in, forwarding
 * `…/mcp` to the run's MCP server. Its port is also
 * published on a free port of the host, where the test calls it over
 * mutual TLS (`localUrl`). Its records arrive with its log. The platform
 * JWT of each request is verified here, as a product does, and a request
 * is listed once that check is done, in the order they arrived.
 */
export async function startStubProduct(input: {
  readonly network: StartedNetwork;
  readonly servicePort: number;
  readonly moduleDirectory: string;
  readonly mcpServerUrl: string;
  readonly tls: { readonly certificateFile: string; readonly privateKeyFile: string };
}): Promise<StubProduct> {
  let entries: Entry[] = [];
  let closedEarly: string[] = [];
  const manifestReads = new Map<string, number>();
  let pending = "";
  const receive = (line: string): void => {
    const recorded = JSON.parse(line) as {
      readonly request?: Omit<ProductRequest, "bearer" | "token">;
      readonly closedEarly?: string;
      readonly manifestRead?: string;
    };
    if (recorded.closedEarly !== undefined) closedEarly.push(recorded.closedEarly);
    if (recorded.manifestRead !== undefined)
      manifestReads.set(recorded.manifestRead, (manifestReads.get(recorded.manifestRead) ?? 0) + 1);
    if (recorded.request === undefined) return;
    const bearer = BEARER_PATTERN.exec(recorded.request.headers["authorization"] ?? "")?.[1];
    const entry: Entry = { request: recorded.request, verified: bearer === undefined };
    if (bearer !== undefined) {
      entry.request = { ...recorded.request, bearer };
      void verifyPlatformJwt({
        token: bearer,
        product: recorded.request.path.split("/")[1] ?? "",
        servicePort: input.servicePort,
      }).then((token) => {
        entry.request = { ...entry.request, token };
        entry.verified = true;
      });
    }
    entries.push(entry);
  };
  const localPort = await findFreePort();
  const controlPort = await findFreePort();
  const moduleFiles = readdirSync(input.moduleDirectory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const source = join(entry.parentPath, entry.name);
      return { source, target: join("/app/module", source.slice(input.moduleDirectory.length)), mode: 0o644 };
    });
  const container = await new GenericContainer(CONTAINER_IMAGES.node)
    .withNetwork(input.network)
    .withNetworkAliases(hostOf(NAME))
    .withCopyDirectoriesToContainer([{ source: SERVER_DIRECTORY, target: "/app/server", mode: 0o755 }])
    .withCopyFilesToContainer([
      { source: input.tls.certificateFile, target: "/app/tls/product.crt", mode: 0o644 },
      { source: input.tls.privateKeyFile, target: "/app/tls/product.key", mode: 0o644 },
      ...moduleFiles,
    ])
    .withEnvironment({
      PORT: String(PORT),
      CONTROL_PORT: String(CONTROL_PORT),
      TLS_CERT: "/app/tls/product.crt",
      TLS_KEY: "/app/tls/product.key",
      MODULE_DIRECTORY: "/app/module",
      MCP_SERVER_URL: input.mcpServerUrl,
      PLATFORM_VERSION: packageJson.version,
      FORWARD_TIMEOUT_MS: String(FORWARD_TIMEOUT_MS),
      EVENT_STREAM_IDLE_TIMEOUT_MS: String(EVENT_STREAM_IDLE_TIMEOUT_MS),
    })
    .withCommand(["node", "/app/server/server.ts"])
    .withExposedPorts({ container: PORT, host: localPort }, { container: CONTROL_PORT, host: controlPort })
    .withLogConsumer((stream) => {
      stream.on("data", (chunk: Buffer | string) => {
        const lines = `${pending}${chunk.toString()}`.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines.filter((candidate) => candidate.startsWith('{"'))) receive(line);
      });
    })
    .withWaitStrategy(Wait.forLogMessage("listening"))
    .start();
  const control = async (path: string, body: Readonly<Record<string, unknown>> = {}): Promise<void> => {
    const answer = await fetch(`http://127.0.0.1:${controlPort}${path}`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (answer.status !== 204) throw new Error(`The stub product refused ${path}: ${answer.status}`);
  };
  return {
    url: `https://${hostOf(NAME)}:${PORT}`,
    localUrl: `https://localhost:${localPort}`,
    requests: () => {
      const unverified = entries.findIndex((entry) => !entry.verified);
      return (unverified === -1 ? entries : entries.slice(0, unverified)).map((entry) => entry.request);
    },
    closedEarly: () => closedEarly,
    failNext: (path, count) => control("/fail-next", { path, count }),
    failManifest: (product, failure) => control("/fail-manifest", { product, failure }),
    manifestReads: (product) => manifestReads.get(product) ?? 0,
    serveModuleFile: (path, body) => control("/serve-module-file", { path, body }),
    clear: async () => {
      entries = [];
      closedEarly = [];
      await control("/clear");
    },
    stop: async () => {
      await container.stop();
    },
  };
}
