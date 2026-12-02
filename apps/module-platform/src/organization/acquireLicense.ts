import type { PlatformFetch } from "@funduslabs/module-sdk";

export interface AcquireLicenseInput {
  readonly product: string;
  readonly plan: string;
  /** The same key for every attempt of one acquisition, so a retry never acquires twice. */
  readonly idempotencyKey: string;
}

/**
 * Acquires a product for the organization (`POST /organization/licenses`,
 * ADR G-0012 §12): takes effect at once, as a `trial` when the plan has
 * trial days and the organization never had a trial of the product, else
 * `active`. Needs `platform.manage_licenses`.
 */
export async function acquireLicense(fetch: PlatformFetch, input: AcquireLicenseInput): Promise<void> {
  const response = await fetch("/api/platform/v1/organization/licenses", {
    method: "POST",
    headers: {
      accept: "application/vnd.api+json",
      "content-type": "application/vnd.api+json",
      "idempotency-key": input.idempotencyKey,
    },
    body: JSON.stringify({
      data: {
        type: "licenses",
        attributes: { plan: input.plan },
        relationships: { product: { data: { type: "products", id: input.product } } },
      },
    }),
  });
  await response.body?.cancel();
}
