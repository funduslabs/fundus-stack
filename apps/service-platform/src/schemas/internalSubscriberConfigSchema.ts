import { z } from "zod";
import { EVENT_TYPE_PATTERN } from "../constants/EVENT_TYPE_PATTERN.ts";

/** The name of a subscriber: lower-case words joined by `-`. */
const NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** A Standard Webhooks signing secret, `whsec_` and the base64 of the key. */
const WEBHOOK_SECRET_PATTERN = /^whsec_[A-Za-z0-9+/]+={0,2}$/u;

/** Fewest bytes of a subscriber's signing key. */
const MIN_SECRET_BYTES = 24;

/**
 * zod schema of one internal subscriber in `platform.internalSubscribers` of
 * `fundus.config.yaml`: a service of the installation, such as the MCP
 * gateway or `service-operator`, that the platform delivers the events of
 * every tenant to, by event type alone. The service need not be a product.
 */
export const internalSubscriberConfigSchema = z.object({
  /** Name of the subscriber, shown in the delivery log and logs of the platform. */
  name: z.string().regex(NAME_PATTERN),
  /** Endpoint the deliveries are posted to: `http` or `https`, without user info or fragment. */
  url: z
    .url({ protocol: /^https?$/u })
    .refine((url) => {
      const parsed = URL.parse(url);
      return parsed !== null && parsed.username === "" && parsed.password === "" && parsed.hash === "";
    }, "The URL must not carry user info or a fragment.")
    .transform((url) => new URL(url).href),
  /** Event types, `<namespace>.*` or `*` for all. */
  eventTypes: z.array(z.string().regex(EVENT_TYPE_PATTERN)).min(1),
  /** Signing secret, `whsec_<base64>` of at least 24 bytes; a reference such as `${env:NAME}`. */
  secret: z
    .string()
    .regex(WEBHOOK_SECRET_PATTERN, "Must be whsec_ and base64.")
    .refine(
      (secret) => Buffer.from(secret.slice("whsec_".length), "base64").length >= MIN_SECRET_BYTES,
      `Must hold at least ${MIN_SECRET_BYTES} bytes.`,
    ),
});
