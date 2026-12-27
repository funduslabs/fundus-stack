import { strictEqual } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { interpolate, requireLastExchange, sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import { type IFakePlatformWorld } from "@fundusstack/testing-sdk/fakes";
import { callPlatform } from "../support/callPlatform.ts";
import { exchangeProductJwt } from "../support/exchangeProductJwt.ts";
import { sampleClientSecret } from "../support/sampleClientSecret.ts";

When(
  "the product calls DELETE {string} on the platform with the JWT of {string} and the If-Match {string}",
  async function (this: IFakePlatformWorld, path: string, name: string, ifMatch: string) {
    await callPlatform(this, {
      method: "DELETE",
      path,
      token: await userJwtOf(this, name),
      headers: { "if-match": interpolate(ifMatch, this.values) },
    });
  },
);

When(
  "{string} of {string} signs in with the client id {string} and the secret {string}",
  async function (
    this: IFakePlatformWorld,
    name: string,
    organization: string,
    clientId: string,
    secret: string,
  ) {
    const id = interpolate(clientId, this.values);
    const credentials = Buffer.from(`${id}:${interpolate(secret, this.values)}`).toString("base64");
    const request = {
      method: "POST",
      host: new URL(this.fakePlatform.url).host,
      path: "/api/platform/v1/auth/oauth/token",
      headers: {
        authorization: `Basic ${credentials}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    };
    const response = await sendHttpRequest({ port: this.fakePlatform.port, ...request });
    this.recordExchange({ request, response });
    const accessToken = (response.json as { readonly access_token?: unknown } | undefined)?.access_token;
    if (typeof accessToken !== "string") return;
    const tenantId = interpolate(`{${organization}}`, this.values);
    this.principals.set(name, { id, type: "service_account", tenantId, token: accessToken });
  },
);

Then(
  "{string} has {int} service account(s)",
  function (this: IFakePlatformWorld, organization: string, count: number) {
    const tenantId = interpolate(`{${organization}}`, this.values);
    strictEqual(this.fakePlatform.serviceAccountsOf(tenantId).length, count);
  },
);

Then(
  "the response holds the certificate authority of {string}",
  async function (this: IFakePlatformWorld, organization: string) {
    const tenantId = interpolate(`{${organization}}`, this.values);
    const { certificate } = await this.fakePlatform.certificateAuthorityOf(tenantId);
    const body = requireLastExchange(this).response.json as
      | { readonly data?: { readonly attributes?: { readonly certificate?: unknown } } }
      | undefined;
    strictEqual(body?.data?.attributes?.certificate, certificate);
  },
);

/** A JWT of the platform for a named user, exchanged by the product from the JWT it received. */
async function userJwtOf(world: IFakePlatformWorld, name: string): Promise<string> {
  const principal = world.principals.get(name);
  if (principal === undefined) throw new Error(`No principal ${name}.`);
  return exchangeProductJwt({
    fakePlatform: world.fakePlatform,
    clientSecret: sampleClientSecret,
    subjectToken: await world.fakePlatform.mintProductJwt({ principalId: principal.id }),
  });
}
