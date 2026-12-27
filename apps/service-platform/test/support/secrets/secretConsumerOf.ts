import { ok } from "@fundusstack/platform-sdk/core";
import {
  createSecretBinder,
  createSecretClient,
  createServiceCredentials,
  type ISecretBinder,
  type ISecretClient,
  type IServiceCredentials,
} from "@fundusstack/platform-sdk";
import type { ISecretResolver } from "@fundusstack/server-sdk/secrets";
import { createTestClient } from "../createTestClient.ts";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { productSecretOf } from "../registry/productSecretOf.ts";
import { testBaseHost } from "../testBaseHost.ts";

/** The service `notes` as a consumer of secrets: the helpers of the SDK and what it stores. */
interface SecretConsumer {
  /** Its credentials, with the token endpoint of the platform. */
  readonly credentials: IServiceCredentials;
  /** Resolves its secrets; an `ISecretResolver` of `@fundusstack/server-sdk/secrets`. */
  secrets: ISecretClient & ISecretResolver;
  /** Binds the secrets of its objects. */
  readonly binder: ISecretBinder;
  /** Its database: the references of each object. */
  readonly stored: Map<string, readonly string[]>;
  /** How often it asked the platform for secrets. */
  resolutions: number;
  /** Whether it reaches the platform. */
  isOnline: boolean;
  /** Starts with an empty cache that keeps a secret for this time. */
  readonly keepFor: (ttlMs: number) => void;
}

/** The consumer of each scenario. */
const consumers = new WeakMap<PlatformWorld, SecretConsumer>();

/** The service `notes` of a scenario, which reaches the platform through the gateway of the run. */
export function secretConsumerOf(world: PlatformWorld): SecretConsumer {
  const existing = consumers.get(world);
  if (existing !== undefined) return existing;
  const stored = new Map<string, readonly string[]>();
  const connection = {
    platformUrl: `http://${testBaseHost}:${world.environment.service.port}`,
    fetch: async (request: Request): Promise<Response> => {
      if (!consumer.isOnline) throw new Error("The platform is out of reach.");
      const { pathname, search, host } = new URL(request.url);
      if (pathname.endsWith("/secret-resolutions")) consumer.resolutions += 1;
      const body = await request.text();
      const { response } = await sendClientRequest({
        port: world.environment.service.port,
        // An address of its own for every request, so no scenario meets a rate limit.
        client: createTestClient(),
        request: {
          method: request.method,
          host,
          path: `${pathname}${search}`,
          headers: Object.fromEntries(request.headers),
          ...(body === "" ? {} : { body }),
        },
      });
      return new Response(response.status === 204 ? null : response.text, {
        status: response.status,
        headers: { "content-type": "application/vnd.api+json" },
      });
    },
  };
  const credentials = createServiceCredentials({
    ...connection,
    serviceSlug: "notes",
    authentication: { clientSecret: productSecretOf("notes") },
  });
  const consumer: SecretConsumer = {
    credentials,
    secrets: createSecretClient({ ...connection, credentials }),
    binder: createSecretBinder({
      ...connection,
      credentials,
      serviceAccountId: "notes",
      readReferences: async ({ object }) => ok(stored.get(object) ?? []),
    }),
    stored,
    resolutions: 0,
    isOnline: true,
    keepFor: (ttlMs) => {
      consumer.secrets = createSecretClient({ ...connection, credentials, ttlMs });
    },
  };
  consumers.set(world, consumer);
  return consumer;
}
