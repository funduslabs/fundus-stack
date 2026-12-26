import { CONTAINER_IMAGES, findFreePort } from "@fundusstack/testing-sdk/environment";
import { type ISentRequest, waitUntil } from "@fundusstack/testing-sdk/steps";
import { fileURLToPath } from "node:url";
import { GenericContainer, type StartedNetwork, Wait } from "testcontainers";
import type { StubPlatform } from "./interfaces/StubPlatform.ts";

/** The stub platform's server, which the container runs. */
const SERVER_FILE = fileURLToPath(new URL("../containers/stubPlatform.mjs", import.meta.url));

/** The stub service, which runs in the same container. */
const SERVICE_FILE = fileURLToPath(new URL("../containers/stubService.mjs", import.meta.url));

/** The OpenAPI document of `service-platform`, the one the platform serves. */
const OPENAPI_FILE = fileURLToPath(new URL("../../../service-platform/openapi/v1.json", import.meta.url));

/** Port of the stub platform in its container. */
const PORT = 8080;

/** Name of the stub platform on the run's network. */
const NAME = "stub-platform";

/** The host the stub takes for the operator address; every other host is the address of its one tenant. */
const STUB_OPERATOR_HOST = "operator.stub.test";

/** How long a record may take to arrive from the container's log, in milliseconds. */
const SETTLE_TIMEOUT_MS = 5000;

/**
 * Starts the stub platform (`test/containers/stubPlatform.mjs`, policy 06
 * § 6.3 (10)) in a container on the run's network at
 * `http://stub-platform:8080`, its port also published on a free port of
 * the host for the test's marks. The stub service (`stubService.mjs`) runs
 * beside it, on ports of its own. Its records arrive with its log;
 * `settle` sends a mark and waits for it, so every record before the mark
 * has arrived.
 */
export async function startStubPlatform(input: { readonly network: StartedNetwork }): Promise<StubPlatform> {
  let requests: ISentRequest[] = [];
  let exchanges: ISentRequest[] = [];
  let issued: string[] = [];
  let serviceRequests: ISentRequest[] = [];
  const marks = new Set<number>();
  let nextMark = 0;
  let pending = "";
  const receive = (line: string): void => {
    const recorded = JSON.parse(line) as {
      readonly request?: ISentRequest;
      readonly exchange?: ISentRequest;
      readonly issued?: string;
      readonly serviceRequest?: ISentRequest;
      readonly mark?: number;
    };
    if (recorded.request !== undefined) requests.push(recorded.request);
    if (recorded.exchange !== undefined) exchanges.push(recorded.exchange);
    if (recorded.issued !== undefined) issued.push(recorded.issued);
    if (recorded.serviceRequest !== undefined) serviceRequests.push(recorded.serviceRequest);
    if (recorded.mark !== undefined) marks.add(recorded.mark);
  };
  const localPort = await findFreePort();
  const container = await new GenericContainer(CONTAINER_IMAGES.node)
    .withNetwork(input.network)
    .withNetworkAliases(NAME)
    .withCopyFilesToContainer([
      { source: SERVER_FILE, target: "/app/server.mjs", mode: 0o644 },
      { source: SERVICE_FILE, target: "/app/stubService.mjs", mode: 0o644 },
      { source: OPENAPI_FILE, target: "/app/openapi.json", mode: 0o644 },
    ])
    .withEnvironment({
      PORT: String(PORT),
      OPERATOR_HOST: STUB_OPERATOR_HOST,
      OPENAPI_FILE: "/app/openapi.json",
    })
    .withCommand(["node", "/app/server.mjs"])
    .withExposedPorts({ container: PORT, host: localPort })
    .withLogConsumer((stream) => {
      stream.on("data", (chunk: Buffer | string) => {
        const lines = `${pending}${chunk.toString()}`.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines.filter((candidate) => candidate.startsWith('{"'))) receive(line);
      });
    })
    .withWaitStrategy(Wait.forLogMessage("listening"))
    .start();
  return {
    url: `http://${NAME}:${PORT}`,
    requests: () => requests,
    exchanges: () => exchanges,
    issued: () => issued,
    serviceRequests: () => serviceRequests,
    settle: async () => {
      const mark = nextMark;
      nextMark += 1;
      const answer = await fetch(`http://127.0.0.1:${localPort}/__test/mark/${mark}`);
      if (answer.status !== 204) throw new Error(`The stub platform refused the mark: ${answer.status}`);
      await waitUntil(() => (marks.has(mark) ? true : undefined), {
        timeoutMs: SETTLE_TIMEOUT_MS,
        description: "the stub platform's records",
        intervalMs: 20,
      });
    },
    changeDocument: async (state) => {
      const answer = await fetch(`http://127.0.0.1:${localPort}/__test/changing-document/${state}`);
      if (answer.status !== 204) throw new Error(`The stub platform refused the state: ${answer.status}`);
    },
    clear: () => {
      requests = [];
      exchanges = [];
      issued = [];
      serviceRequests = [];
    },
    stop: async () => {
      await container.stop();
    },
  };
}
