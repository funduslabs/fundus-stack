/**
 * @file `Then` steps on what the scenario's identity providers received.
 */
import { Then } from "@cucumber/cucumber";
import { deepStrictEqual, ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then(
  "the identity provider {string} was asked for tokens once, with HTTP Basic credentials of its client",
  async function (this: PlatformWorld, name: string) {
    const server = this.identityProviderServer;
    ok(server !== undefined, "The scenario started no identity provider.");
    const requests = (await server.tokenRequests()).filter((request) =>
      request.path.startsWith(`/${name.toLowerCase()}/`),
    );
    deepStrictEqual(
      requests.map(({ clientId, authentication }) => ({ clientId, authentication })),
      [{ clientId: this.values.get(`${name}.clientId`), authentication: "client_secret_basic" }],
    );
  },
);
