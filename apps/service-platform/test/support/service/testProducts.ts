import { productWebhookPathOf } from "../registry/productWebhookPathOf.ts";
import { productWebhookSecretOf } from "../registry/productWebhookSecretOf.ts";

/**
 * The products of the test installation, all served by the stub product
 * under their slug except `offline`, whose origin answers nothing:
 * `notes` (a trial plan, a declared permission, a route permission, a
 * SpiceDB fragment and events), `wiki` (no trial, a small rate limit per
 * credential), `legacy` (its manifest needs another platform version),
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
      plans: [
        { id: "team", name: "Team", trialDays: 14, limits: { seats: 5 } },
        { id: "enterprise", name: "Enterprise", limits: { seats: null, notebooks: 1000 } },
      ],
      defaultPlan: "team",
    },
    {
      slug: "wiki",
      origin: `${stubProductUrl}/wiki`,
      secret: "wiki-test-secret",
      plans: [{ id: "standard", name: "Standard" }],
      rateLimits: { perCredential: 3 },
      webhooks: [
        {
          url: `${stubProductUrl}${productWebhookPathOf("wiki")}`,
          eventTypes: ["user.deleted", "license.*"],
          secret: productWebhookSecretOf("wiki"),
        },
      ],
    },
    { slug: "legacy", origin: `${stubProductUrl}/legacy`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "wonky", origin: `${stubProductUrl}/wonky`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "ungated", origin: `${stubProductUrl}/ungated`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "offline", origin: "http://127.0.0.1:9/offline", plans: [{ id: "basic", name: "Basic" }] },
    { slug: "copycat", origin: `${stubProductUrl}/copycat`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "bulky", origin: `${stubProductUrl}/bulky`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "moved", origin: `${stubProductUrl}/moved`, plans: [{ id: "basic", name: "Basic" }] },
    { slug: "garbled", origin: `${stubProductUrl}/garbled`, plans: [{ id: "basic", name: "Basic" }] },
  ];
}
