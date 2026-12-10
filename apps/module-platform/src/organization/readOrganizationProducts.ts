import type { PlatformFetch } from "@funduslabs/module-sdk";
import type { components, License } from "@funduslabs/platform-sdk";
import type { OrganizationProducts, OrganizationProduct } from "./interfaces.ts";

type ProductsListDocument = components["schemas"]["ProductsListDocument"];
type Licenses = components["schemas"]["Licenses"];

/** Every product configured for the installation, with its license, in pages of 100. */
const FIRST_PAGE = "/api/platform/v1/organization/products?include=license&page[size]=100";

/**
 * Every product the installation offers the organization and the
 * organization's license of each (`GET /organization/products?include=license`):
 * one request per 100 products, and where the organization asks for a
 * license, when the installation names it. Licenses are read by members of
 * the organization; only operators give and change them.
 */
export async function readOrganizationProducts(
  fetch: PlatformFetch,
  signal?: AbortSignal,
): Promise<OrganizationProducts> {
  const products: OrganizationProduct[] = [];
  let salesEmail: string | undefined;
  const read = new Set<string>();
  let next: string | null | undefined = FIRST_PAGE;
  // A link already read would loop forever; the platform never repeats one.
  while (typeof next === "string" && !read.has(next)) {
    read.add(next);
    const response = await fetch(next, {
      headers: { accept: "application/vnd.api+json" },
      ...(signal === undefined ? {} : { signal }),
    });
    const page = (await response.json()) as ProductsListDocument;
    salesEmail ??= page.meta?.salesEmail;
    const licenses = new Map(
      (page.included ?? []).flatMap((resource) => {
        const license = resource as Partial<Licenses>;
        return license.type === "licenses" && typeof license.id === "string"
          ? [[license.id, { id: license.id, ...license.attributes } as License] as const]
          : [];
      }),
    );
    for (const { id, attributes, relationships } of page.data) {
      const licenseId = relationships?.license?.data?.id;
      products.push({
        slug: id,
        name: attributes.localizedName ?? { en: attributes.name ?? id },
        description: attributes.description ?? "",
        status: attributes.status ?? "available",
        plans: attributes.plans ?? [],
        defaultPlan: attributes.defaultPlan,
        license: licenseId === undefined ? undefined : licenses.get(licenseId),
      });
    }
    next = page.links?.next;
  }
  return { products, salesEmail };
}
