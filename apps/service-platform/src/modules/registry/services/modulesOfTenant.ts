import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantModule } from "../interfaces/TenantModule.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { listActiveCustomerModuleRows } from "../repositories/listActiveCustomerModuleRows.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Every module of a tenant's user interface in one ordered list: first the
 * modules of the installation (products and extensions whose configuration
 * names a module address) that are enabled for the tenant, in the order of
 * the configuration, then the active customer modules of the tenant in the
 * order of their registration. The first plugin of this order wins where an
 * extension point takes only one, so the order is the same on every page
 * load (`Module federation.md`, Conflicts).
 */
export async function modulesOfTenant(
  context: ApplicationContext,
  input: { readonly tenantId: string },
): Promise<TenantModule[]> {
  const { enabled, customerModules } = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => ({
      enabled: new Set((await findEnabledProducts(transaction)).map((row) => row.product)),
      customerModules: await listActiveCustomerModuleRows(transaction),
    }),
  });
  const installed = useProductRegistry().products.flatMap((product): TenantModule[] => {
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
    ...customerModules.map((customerModule): TenantModule => ({
      slug: customerModule.slug,
      name: customerModule.name,
      description: customerModule.description,
      source: "tenant",
      url: customerModule.url,
    })),
  ];
}
