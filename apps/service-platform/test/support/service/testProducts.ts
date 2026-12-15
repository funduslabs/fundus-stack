import { productWebhookPathOf } from "../registry/productWebhookPathOf.ts";
import { productWebhookSecretOf } from "../registry/productWebhookSecretOf.ts";
import { testServiceKey } from "./testServiceKey.ts";

/**
 * The products of the test installation, all served by the stub product
 * under their slug except `offline`, whose origin answers nothing (`wiki`
 * still serves the earlier path and format):
 * `notes` (a declared permission, a route permission, a
 * SpiceDB fragment and events), `wiki` (a small rate limit per
 * credential, a webhook subscriber and a public key for `private_key_jwt`), `legacy` (its manifest needs another platform version),
 * `wonky` (its manifest is invalid), `ungated` (its SpiceDB fragment has a
 * permission without `& tenant->member`), `copycat` (claims the event
 * prefix of `notes`, listed before it), `bulky` (its manifest is too
 * large), `moved` (its manifest redirects) and `garbled` (its manifest is
 * malformed JSON).
 * The secrets are test values only.
 */
export function testProducts(stubProductUrl: string): Record<string, unknown>[] {
  return [
    {
      slug: "notes",
      origin: `${stubProductUrl}/notes`,
      secret: "notes-test-secret",
    },
    {
      slug: "wiki",
      origin: `${stubProductUrl}/wiki`,
      secret: "wiki-test-secret",
      jwks: { keys: [testServiceKey().publicJwk] },
      rateLimits: { perCredential: 3 },
      webhooks: [
        {
          url: `${stubProductUrl}${productWebhookPathOf("wiki")}`,
          eventTypes: ["platform.user.deleted", "platform.user.deactivated", "platform.product.*"],
          secret: productWebhookSecretOf("wiki"),
        },
      ],
    },
    { slug: "legacy", origin: `${stubProductUrl}/legacy` },
    { slug: "wonky", origin: `${stubProductUrl}/wonky` },
    { slug: "ungated", origin: `${stubProductUrl}/ungated` },
    { slug: "offline", origin: "http://127.0.0.1:9/offline" },
    { slug: "copycat", origin: `${stubProductUrl}/copycat` },
    { slug: "bulky", origin: `${stubProductUrl}/bulky` },
    { slug: "moved", origin: `${stubProductUrl}/moved` },
    { slug: "garbled", origin: `${stubProductUrl}/garbled` },
  ];
}
