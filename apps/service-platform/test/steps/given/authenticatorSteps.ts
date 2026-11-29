/**
 * @file Steps that compute codes like an authenticator app: for a
 * principal's enrolled app, or for a secret from an `enroll-mfa` response.
 * They remember the code as a value for the next request body.
 */
import { ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { computeTotp } from "../../support/totp/computeTotp.ts";
import { nextAuthenticatorCode } from "../../support/totp/nextAuthenticatorCode.ts";
import { secretOfOtpauthUri } from "../../support/totp/secretOfOtpauthUri.ts";
import { totpStepMs } from "../../support/totp/totpStepMs.ts";
import { wrongAuthenticatorCode } from "../../support/totp/wrongAuthenticatorCode.ts";

Given(
  "I remember an authenticator code of {string} as {string}",
  { timeout: 45_000 },
  async function (this: PlatformWorld, alias: string, name: string) {
    const app = requirePrincipal(this, alias).authenticator;
    ok(app, `"${alias}" has no authenticator app.`);
    this.values.set(name, await nextAuthenticatorCode(app));
  },
);

Given(
  "I remember a wrong authenticator code of {string} as {string}",
  function (this: PlatformWorld, alias: string, name: string) {
    const app = requirePrincipal(this, alias).authenticator;
    ok(app, `"${alias}" has no authenticator app.`);
    this.values.set(name, wrongAuthenticatorCode(app.secret));
  },
);

Given(
  "I remember a recovery code of {string} as {string}",
  function (this: PlatformWorld, alias: string, name: string) {
    const code = requirePrincipal(this, alias).authenticator?.recoveryCodes.shift();
    ok(code, `"${alias}" has no unused recovery code.`);
    this.values.set(name, code);
  },
);

Given(
  "I remember the authenticator code for {string} as {string}",
  function (this: PlatformWorld, uri: string, name: string) {
    const secret = secretOfOtpauthUri(interpolate(uri, this.values));
    this.values.set(name, computeTotp(secret, Math.floor(Date.now() / totpStepMs)));
  },
);

Given(
  "I remember a wrong authenticator code for {string} as {string}",
  function (this: PlatformWorld, uri: string, name: string) {
    this.values.set(name, wrongAuthenticatorCode(secretOfOtpauthUri(interpolate(uri, this.values))));
  },
);
