import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantModule } from "../interfaces/ITenantModule.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { listActiveCustomerModuleRows } from "../repositories/listActiveCustomerModuleRows.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Every module of a tenant's user interface in one ordered list: first the
 * modules of the installation (products and extensions whose configuration
 * names a module address) that are enabled for the tenant, in the order of
 * the configuration, then those of the configuration that belong to no
 * product (`platform.modules`), which every tenant has, then the active customer modules of the tenant in the
 * order of their registration. The first plugin of this order wins where an
 * extension point takes only one, so the order is the same on every page
 * load (`Module federation.md`, Conflicts).
 *
 * @param context - The context of the work, for the database transaction.
 * @param input - The tenant whose modules are listed.
 * @returns The modules in the order the host loads them.
 */
export async function modulesOfTenant(
  context: IWorkContext,
  input: { readonly tenantId: string },
): Promise<ITenantModule[]> {
  const { enabled, customerModules } = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => ({
      enabled: new Set((await findEnabledProducts(transaction)).map((row) => row.product)),
      customerModules: await listActiveCustomerModuleRows(transaction),
    }),
  });
  const installed = useProductRegistry().products.flatMap((product): ITenantModule[] => {
    const module = product.config.module;
    if (module === undefined || !enabled.has(product.slug)) return [];
    return [
      {
        slug: product.slug,
        name: product.manifest?.name.en ?? product.slug,
        description: product.manifest?.description?.en ?? "",
        source: "installation",
        url: module.url,
      },
    ];
  });
  return [
    ...installed,
    ...modulesWithoutProduct(),
    ...customerModules.map((customerModule): ITenantModule => ({
      slug: customerModule.slug,
      name: customerModule.name,
      description: customerModule.description,
      source: "tenant",
      url: customerModule.url,
    })),
  ];
}

/** The modules of the configuration that belong to no product; the address of their own service is not for the list. */
function modulesWithoutProduct(): ITenantModule[] {
  return usePlatformConfig().modules.map(({ slug, name, description, url }) => ({
    slug,
    name,
    description,
    source: "installation",
    url,
  }));
}
