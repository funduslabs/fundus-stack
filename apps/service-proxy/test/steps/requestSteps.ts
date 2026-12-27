/**
 * @file `Given` and `When` steps of the requests a scenario sends through
 * the proxy. Values in `{name}` are replaced by remembered values when a
 * request is sent.
 */
import { type DataTable, Given, When } from "@cucumber/cucumber";
import { interpolate, sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import type { ProxyWorld } from "../support/interfaces/ProxyWorld.ts";

/** The `Host` of a request whose scenario set none: an address of the stub platform's one tenant. */
const TENANT_HOST = "acme.stub.test";

Given("a proxy in front of a stub platform", function (this: ProxyWorld) {
  // Started once for the run by the `BeforeAll` hook; the step names it for the reader.
});

Given("the request header {string} is {string}", function (this: ProxyWorld, name: string, value: string) {
  this.pendingRequest = {
    ...this.pendingRequest,
    headers: { ...this.pendingRequest.headers, [name.toLowerCase()]: value },
  };
});

Given("the next request carries these headers:", function (this: ProxyWorld, table: DataTable) {
  const headers = table.hashes().map(({ header = "", value = "" }) => [header.toLowerCase(), value]);
  this.pendingRequest = {
    ...this.pendingRequest,
    headers: { ...this.pendingRequest.headers, ...Object.fromEntries(headers) },
  };
});

Given("the request body is {string}", function (this: ProxyWorld, body: string) {
  this.pendingRequest = { ...this.pendingRequest, body };
});

When(
  "I send {word} {string} through that proxy",
  async function (this: ProxyWorld, method: string, path: string) {
    const { host, ...headers } = Object.fromEntries(
      Object.entries(this.pendingRequest.headers).map(([name, value]) => [
        name,
        interpolate(value, this.values),
      ]),
    );
    const request = { method, host: host ?? TENANT_HOST, path: interpolate(path, this.values), headers };
    const { body } = this.pendingRequest;
    const response = await sendHttpRequest({
      port: this.environment.proxy.port,
      ...request,
      ...(body === undefined ? {} : { body }),
    });
    this.recordExchange({ request, response });
    this.pendingRequest = { headers: {} };
  },
);
