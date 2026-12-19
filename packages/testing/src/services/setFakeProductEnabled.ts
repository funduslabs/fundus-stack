import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { ISetProductEnabledArgs } from "../interfaces/ISetProductEnabledArgs.ts";
import { valueOrThrow } from "./valueOrThrow.ts";
import { writeProductEnabled } from "./writeProductEnabled.ts";

/**
 * Enables or disables the product for an organisation of the fake platform
 * and keeps its relationships in step with it. Throws for an unknown
 * organisation or a failed write, as a fixture fails its test.
 *
 * @param state - Everything the fake platform's handlers share.
 * @param input - The tenant id of the organisation and whether the product is enabled for it.
 */
export async function setFakeProductEnabled(
  state: IFakePlatformState,
  input: ISetProductEnabledArgs,
): Promise<void> {
  const { tenantId, isEnabled } = input;
  const tenant = state.tenants.get(tenantId);
  if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
  state.tenants.set(tenantId, { ...tenant, isEnabled });
  valueOrThrow(
    await writeProductEnabled(state, {
      tenantId,
      slug: state.manifest.slug,
      namespace: state.namespace,
      isEnabled,
    }),
  );
}
