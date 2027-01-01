import type { StartedNetwork } from "testcontainers";
import type { TargetRequest, TargetServer } from "../interfaces/TargetServer.ts";
import { startTestServer } from "./startTestServer.ts";

/**
 * Starts a server of a customer in a container on the run's network
 * (`test/containers/testServer.mjs`, role `target`): `/redirect` answers
 * `307` to the loopback of whoever follows it, `/echo-stream` sends every
 * chunk of the body back as it arrives, and every other path answers with
 * what it received, as JSON. With `tls` it serves HTTPS and asks for a
 * client certificate of its authority.
 */
export async function startTargetServer(input: {
  readonly name: string;
  readonly network: StartedNetwork;
  readonly tls?: { readonly certificate: string; readonly key: string; readonly authority: string };
}): Promise<TargetServer> {
  const server = await startTestServer({
    role: "target",
    name: input.name,
    network: input.network,
    ...(input.tls === undefined ? {} : { tls: input.tls }),
  });
  return {
    server,
    url: `${input.tls === undefined ? "http" : "https"}://${server.host}:${server.port}`,
    requests: async () =>
      (await server.records()).flatMap((record) =>
        record["request"] === undefined ? [] : [record["request"] as TargetRequest],
      ),
    close: async () => {
      await server.container.stop();
    },
  };
}
