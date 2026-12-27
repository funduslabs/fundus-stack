import { CONTAINER_IMAGES } from "@fundusstack/testing-sdk/environment";
import { fileURLToPath } from "node:url";
import { GenericContainer, type StartedNetwork, type StartedTestContainer, Wait } from "testcontainers";
import { hostOf } from "../service/hostOf.ts";
import type { TestServer } from "../interfaces/TestServer.ts";

/** The servers' script, which the container runs. */
const SCRIPT = fileURLToPath(new URL("../../containers/testServer.mjs", import.meta.url));

/** Port of the server in its container. */
const PORT = 8443;

/** Where the container finds the TLS files. */
const TLS_DIRECTORY = "/app/tls";

/** The file the server appends its records to. */
const RECORDS = "/app/records.jsonl";

/** The file a customer server answers as its manifest while it exists. */
const MANIFEST = "/app/manifest.json";

/**
 * Starts one server of `test/containers/testServer.mjs` (a customer's,
 * the target of the way out, a key set, identity providers, or a port that
 * closes every connection) in a container: on the run's network under its name, or, with
 * `inNetworkOf`, in the network of another container, where it listens on
 * that container's loopback as well. Its records are read from the
 * container's file, not its log: the server writes a record before it
 * answers, but its log reaches the test later, under load after the answer.
 */
export async function startTestServer(input: {
  readonly role: "customer" | "target" | "jwks" | "oidc" | "closing";
  readonly name: string;
  readonly network: StartedNetwork;
  /** A container whose network the server shares instead, e.g. a gateway's. */
  readonly inNetworkOf?: StartedTestContainer;
  /** Certificate, key and trusted authority, as PEM. */
  readonly tls?: { readonly certificate: string; readonly key: string; readonly authority: string };
  /** Further environment variables, e.g. `JWKS`. */
  readonly environment?: Readonly<Record<string, string>>;
}): Promise<TestServer> {
  const host = input.inNetworkOf === undefined ? hostOf(input.name) : "localhost";
  const base = new GenericContainer(CONTAINER_IMAGES.node);
  const placed =
    input.inNetworkOf === undefined
      ? base.withNetwork(input.network).withNetworkAliases(host)
      : base.withNetworkMode(`container:${input.inNetworkOf.getId()}`);
  const container = await placed
    .withCopyFilesToContainer([{ source: SCRIPT, target: "/app/testServer.mjs", mode: 0o644 }])
    .withCopyContentToContainer(
      input.tls === undefined
        ? []
        : [
            { content: input.tls.certificate, target: `${TLS_DIRECTORY}/server.crt`, mode: 0o644 },
            { content: input.tls.key, target: `${TLS_DIRECTORY}/server.key`, mode: 0o644 },
            { content: input.tls.authority, target: `${TLS_DIRECTORY}/ca.crt`, mode: 0o644 },
          ],
    )
    .withEnvironment({
      ...input.environment,
      ROLE: input.role,
      PORT: String(PORT),
      RECORDS,
      MANIFEST,
      ...(input.tls === undefined
        ? {}
        : {
            TLS_CERT: `${TLS_DIRECTORY}/server.crt`,
            TLS_KEY: `${TLS_DIRECTORY}/server.key`,
            TLS_CA: `${TLS_DIRECTORY}/ca.crt`,
          }),
    })
    .withCommand(["node", "/app/testServer.mjs"])
    .withWaitStrategy(Wait.forLogMessage("listening"))
    .start();
  const records = async (): Promise<readonly Readonly<Record<string, unknown>>[]> => {
    // No file yet: no record yet.
    const { output } = await container.exec(["sh", "-c", `cat ${RECORDS} 2>/dev/null || true`]);
    return output
      .split("\n")
      .filter((line) => line.startsWith('{"'))
      .map((line) => JSON.parse(line) as Readonly<Record<string, unknown>>);
  };
  const serveManifest = async (content: string | undefined): Promise<void> => {
    if (content === undefined) {
      await container.exec(["rm", "-f", MANIFEST]);
      return;
    }
    await container.copyContentToContainer([{ content, target: MANIFEST, mode: 0o644 }]);
  };
  return { host, port: PORT, records, serveManifest, container };
}
