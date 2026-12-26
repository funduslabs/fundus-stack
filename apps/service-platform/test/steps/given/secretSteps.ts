/**
 * @file `Given` steps for the secret store, made through the API by a
 * principal: folders (`folderKeyOf` names their ids, `{folder.payments.db}`),
 * secrets (`{<NAME>}`) and rights on folders (`{grant}`).
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { createSecretFolderThroughApi } from "../../support/secrets/createSecretFolderThroughApi.ts";
import { folderKeyOf } from "../../support/secrets/folderKeyOf.ts";
import { postSecretResource } from "../../support/secrets/postSecretResource.ts";
import { rootFolderIdOf } from "../../support/secrets/rootFolderIdOf.ts";

/** The path segment and resource type of each kind of principal. */
const HOLDER_TYPES = { user: "users", team: "teams", "service account": "service-accounts" } as const;

Given(
  "{string} opened the secret store of {string}",
  async function (this: PlatformWorld, principal: string, tenant: string) {
    await rootFolderIdOf(this, { principal, tenant });
  },
);

Given(
  "{string} created the secret folder {string} in {string}",
  async function (this: PlatformWorld, principal: string, path: string, tenant: string) {
    await createSecretFolderThroughApi(this, { principal, tenant, path });
  },
);

Given(
  "{string} stored the secret {string} with the value {string} in the folder {string} of {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    name: string,
    value: string,
    path: string,
    tenant: string,
  ) {
    const folderId = this.values.get(folderKeyOf(path)) ?? "";
    const id = await postSecretResource(this, {
      principal,
      tenant,
      path: `/api/platform/v1/secret-folders/${folderId}/secrets`,
      data: { type: "secrets", attributes: { name, value: interpolate(value, this.values) } },
    });
    this.values.set(name, id);
  },
);

Given(
  /^"([^"]*)" gave the (user|team|service account) "([^"]*)" the right "([^"]*)" on the folder "([^"]*)" of "([^"]*)"$/u,
  async function (
    this: PlatformWorld,
    principal: string,
    kind: keyof typeof HOLDER_TYPES,
    holder: string,
    right: string,
    path: string,
    tenant: string,
  ) {
    const id = await postSecretResource(this, {
      principal,
      tenant,
      path: `/api/platform/v1/secret-folders/${this.values.get(folderKeyOf(path)) ?? ""}/secret-folder-grants`,
      data: {
        type: "secret-folder-grants",
        attributes: { right },
        relationships: {
          principal: {
            data: { type: HOLDER_TYPES[kind], id: this.values.get(`${holder}.id`) ?? holder },
          },
        },
      },
    });
    this.values.set("grant", id);
  },
);

Given(
  "{string} filled the secret store of {string} up to its limit of {int} entries",
  async function (this: PlatformWorld, principal: string, tenant: string, limit: number) {
    const root = await rootFolderIdOf(this, { principal, tenant });
    for (let index = 1; index < limit; index += 1) {
      await postSecretResource(this, {
        principal,
        tenant,
        path: `/api/platform/v1/secret-folders/${root}/secrets`,
        data: { type: "secrets", attributes: { name: `FILLER_${index}`, value: "" } },
      });
    }
  },
);

Given(
  "the request body creates the secret {string} with a value of {int} bytes",
  function (this: PlatformWorld, name: string, size: number) {
    // Two bytes of UTF-8 per character, so a limit on characters would not do.
    const value = "\u00e9".repeat(Math.floor(size / 2)) + "x".repeat(size % 2);
    this.pendingRequest = {
      ...this.pendingRequest,
      body: JSON.stringify({ data: { type: "secrets", attributes: { name, value } } }),
    };
  },
);

Given("the request body imports {int} secrets", function (this: PlatformWorld, count: number) {
  const content = Array.from({ length: count }, (_, index) => `SECRET_${index}=test-value`).join("\n");
  this.pendingRequest = {
    ...this.pendingRequest,
    body: JSON.stringify({ data: { type: "secret-folders", attributes: { content } } }),
  };
});

Given(
  "the request body imports a file of {int} empty lines and one secret",
  function (this: PlatformWorld, lines: number) {
    const content = `${"\n".repeat(lines)}API_KEY=test-value`;
    const body = JSON.stringify({ data: { type: "secret-folders", attributes: { content } } });
    this.pendingRequest = { ...this.pendingRequest, body };
  },
);
