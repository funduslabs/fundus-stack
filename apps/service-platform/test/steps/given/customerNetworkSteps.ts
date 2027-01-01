/**
 * @file Steps for the network between the proxy and the server of a customer:
 * a name with several addresses, and a lost packet.
 */
import { Given } from "@cucumber/cucumber";
import { equal, ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestServer } from "../../support/interfaces/TestServer.ts";

/** A private IPv6 address. The containers have no IPv6, so connecting to it fails at once. */
const UNREACHABLE_ADDRESS = "fd12:3456:789a::1";

/** The server of a customer of the scenario. */
function customersServerOf(world: PlatformWorld): TestServer {
  const server = (world.targetServer ?? world.customerServer)?.server;
  ok(server, "The scenario has no server of a customer.");
  return server;
}

Given(
  "the name of the customer's server also has an address that cannot be reached",
  async function (this: PlatformWorld) {
    const { host, container } = customersServerOf(this);
    const address = container.getIpAddress(this.environment.network.getName());
    // The scenario's own proxy, if it has one. Its name is of this scenario only, so the shared proxy may keep it.
    const proxy =
      this.replicas.find((replica) => replica.host.includes("-proxy")) ?? this.environment.service;
    const lines = [address, UNREACHABLE_ADDRESS].map((entry) => `${entry} ${host}`).join("\\n");
    const { exitCode, output } = await proxy.container.exec(
      ["sh", "-c", `printf '${lines}\\n' >> /etc/hosts`],
      { user: "root" },
    );
    equal(exitCode, 0, output);
  },
);

Given("the first packet to the customer's server is lost", async function (this: PlatformWorld) {
  const { exitCode, output } = await customersServerOf(this).container.exec(["kill", "-USR2", "1"]);
  equal(exitCode, 0, output);
});
