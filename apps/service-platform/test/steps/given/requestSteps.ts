/**
 * @file `Given` steps that prepare the next request: headers and body.
 * Values in `{name}` are replaced by remembered values when it is sent.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Given("the request header {string} is {string}", function (this: PlatformWorld, name: string, value: string) {
  this.pendingRequest = {
    ...this.pendingRequest,
    headers: { ...this.pendingRequest.headers, [name.toLowerCase()]: value },
  };
});

Given("the request has no Origin header", function (this: PlatformWorld) {
  this.pendingRequest = { ...this.pendingRequest, hasNoOrigin: true };
});

Given("the request body is:", function (this: PlatformWorld, body: string) {
  this.pendingRequest = { ...this.pendingRequest, body };
});

Given("the requests of the scenario go to the platform behind the gateway", function (this: PlatformWorld) {
  this.servicePort = this.environment.platform.port;
});
