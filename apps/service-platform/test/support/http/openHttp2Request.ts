import { connect } from "node:http2";
import { readFileSync } from "node:fs";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import type { Http2Request } from "../interfaces/Http2Request.ts";
import type { InternalCall } from "../interfaces/InternalCall.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * Opens a request of a service at the internal address over HTTP/2, on a
 * connection of its own. A body is sent without the end of the stream, so
 * the request never arrives completely.
 */
export function openHttp2Request(world: PlatformWorld, call: InternalCall): Http2Request {
  ok(world.internalTls, "The platform must answer at its internal address.");
  const { certificates, platformPort } = world.internalTls;
  const session = connect(`https://localhost:${platformPort}`, {
    ca: readFileSync(certificates.authorityFile, "utf8"),
    cert: readFileSync(certificates.gateway.certificateFile, "utf8"),
    key: readFileSync(certificates.gateway.privateKeyFile, "utf8"),
  });
  const headers = Object.fromEntries(
    Object.entries(call.headers ?? {}).map(([name, value]) => [name, interpolate(value, world.values)]),
  );
  const stream = session.request(
    { ":method": call.method, ":path": interpolate(call.path, world.values), ...headers },
    { endStream: call.body === undefined },
  );
  if (call.body !== undefined) stream.write(interpolate(call.body, world.values));
  let text = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk: string) => {
    text += chunk;
  });
  // The end of the connection shows as `closed`; its reason does not matter.
  session.on("error", () => {});
  stream.on("error", () => {});
  return {
    status: new Promise((resolve, reject) => {
      stream.once("response", (response) => resolve(response[":status"] ?? 0));
      stream.once("close", () => reject(new Error("The request was cut off without an answer.")));
    }),
    closed: new Promise((resolve) => {
      stream.once("close", () => resolve(text));
    }),
    isOpen: () => !stream.closed && !stream.destroyed,
    close: () => session.destroy(),
  };
}
