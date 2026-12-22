import { z } from "zod";

/** A host name, or `*.` and the domain whose subdomains it stands for. */
const hostPatternSchema = z
  .string()
  .regex(/^(?:\*\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*$/u, "must be a host name, or *.<domain>.");

/** The secret sources that tenants register. */
export const secretSourcesConfigSchema = z
  .object({
    /**
     * The hosts a source may have (`vault.example.com`, `*.example.com`);
     * every host when absent. The way out of the gateway checks the address
     * of every call besides (`gateway.wayOut`).
     */
    allowedHosts: z.array(hostPatternSchema).optional(),
    /**
     * The base URLs of integrations inside the cluster, which a source may
     * have as well. The platform calls them directly: the way out never
     * reaches the network of the cluster.
     */
    internalUrls: z.array(z.url()).default([]),
    /** Whether a source may be registered with `http:`; for development and tests only. */
    isHttpAllowed: z.boolean().default(false),
  })
  .prefault({});
