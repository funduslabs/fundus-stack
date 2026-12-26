import { interpolate, toReceivedResponse, type IReceivedResponse } from "@fundusstack/testing-sdk/steps";
import { request as httpRequest } from "node:http";
import { Readable } from "node:stream";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { recordApiCall } from "../recordApiCall.ts";
import { requireTenant } from "../requireTenant.ts";

/** The size of one part of the body. */
const PART_BYTES = 65_536;

/** What {@link postStreamedBody} sends. */
interface PostStreamedBodyInput {
  /** The tenant to whose host it is sent. */
  readonly tenant: string;
  readonly path: string;
  /** How long the body is. */
  readonly bytes: number;
  /** Headers besides the pending ones of the scenario. */
  readonly headers: Readonly<Record<string, string>>;
}

/** The body in parts, so that Node.js sends it chunked, without a `Content-Length`. */
function* partsOf(bytes: number): Generator<Buffer> {
  for (let sent = 0; sent < bytes; sent += PART_BYTES)
    yield Buffer.alloc(Math.min(PART_BYTES, bytes - sent), "x");
}

/**
 * Posts a body without a declared length to a tenant's host and records the
 * exchange. The service may answer before the whole body was sent.
 */
export async function postStreamedBody(world: PlatformWorld, input: PostStreamedBodyInput): Promise<void> {
  const { port } = world.environment.service;
  const path = interpolate(input.path, world.values);
  const { host } = requireTenant(world, input.tenant);
  const headers = {
    "content-type": "application/vnd.api+json",
    "x-forwarded-for": world.client.clientAddress,
    ...world.pendingRequest.headers,
    ...input.headers,
  };
  const response = await new Promise<IReceivedResponse>((resolve, reject) => {
    const outgoing = httpRequest(
      {
        host: "127.0.0.1",
        port,
        path,
        method: "POST",
        headers: { ...headers, host: host.includes(":") ? host : `${host}:${port}` },
      },
      (incoming) => {
        const chunks: Buffer[] = [];
        incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
        incoming.once("end", () =>
          resolve(toReceivedResponse({ incoming, body: Buffer.concat(chunks).toString("utf8") })),
        );
      },
    );
    outgoing.on("error", reject);
    Readable.from(partsOf(input.bytes)).pipe(outgoing);
  });
  const operation = recordApiCall({ method: "POST", path, status: response.status });
  world.exchanges.push({
    request: { method: "POST", host, path, headers },
    response,
    ...(operation === undefined ? {} : { operation }),
  });
  world.pendingRequest = { headers: {} };
}
