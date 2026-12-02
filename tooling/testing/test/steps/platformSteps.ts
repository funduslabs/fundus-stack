import { When } from "@cucumber/cucumber";
import { interpolate, type FakePlatformWorld } from "../../src/index.ts";
import { callPlatform } from "../support/callPlatform.ts";
import { requestProductCredential } from "../support/requestProductCredential.ts";
import { sampleClientSecret } from "../support/sampleClientSecret.ts";

When(
  "the product calls {word} {string} on the platform for {string} with:",
  async function (this: FakePlatformWorld, method: string, path: string, organization: string, body: string) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token, body });
  },
);

When(
  "the product calls {word} {string} on the platform for {string}",
  async function (this: FakePlatformWorld, method: string, path: string, organization: string) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token });
  },
);

When(
  "the product calls {word} {string} on the platform with the JWT of {string} and:",
  async function (this: FakePlatformWorld, method: string, path: string, name: string, body: string) {
    const principal = this.principals.get(name);
    if (principal === undefined) throw new Error(`No principal ${name}.`);
    const token = await this.fakePlatform.mintProductJwt({ principalId: principal.id });
    await callPlatform(this, { method, path, token, body });
  },
);

When(
  "the product calls {word} {string} on the platform with the key {string} for {string} with:",
  async function (
    this: FakePlatformWorld,
    method: string,
    path: string,
    key: string,
    organization: string,
    body: string,
  ) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token, body, headers: { "idempotency-key": key } });
  },
);
