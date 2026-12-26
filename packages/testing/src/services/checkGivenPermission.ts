import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult } from "@fundusstack/platform-sdk/core";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";

/**
 * Whether a caller may give a permission, as on the platform: it must be a
 * permission of the platform or of the product (`422`), a permission of the
 * product needs the product enabled (`409` `product_not_enabled`), and the
 * caller must hold it (`403` `permission_not_held`).
 *
 * @param state - The fake platform's state.
 * @param input - The caller, the permission as `<slug>.<name>` and its index in the request.
 * @returns Nothing when it may, or the error to answer.
 */
export async function checkGivenPermission(
  state: IFakePlatformState,
  input: { readonly caller: IFakeCaller; readonly permission: string; readonly index: number },
): Promise<IResult<void, IFakeError>> {
  const { caller, permission } = input;
  const isPlatformPermission = PLATFORM_PERMISSIONS.some((id) => id === permission);
  const isProductPermission = ["use", ...state.manifest.permissions.map(({ name }) => name)].some(
    (name) => `${state.manifest.slug}.${name}` === permission,
  );
  if (!isPlatformPermission && !isProductPermission) {
    return err({
      code: "validation_failed",
      detail: "No such permission.",
      source: { pointer: `/data/${input.index}/id` },
    });
  }
  if (isProductPermission && !hasEnabledProduct(state.tenants.get(caller.tenantId))) {
    return err({ code: "product_not_enabled", detail: "The product is not enabled for the organization." });
  }
  const held = await checkCallerPermission({
    state,
    caller,
    permission: spiceDbPermissionNameOf(permission),
  });
  if (held.isOk || held.error.code !== "permission_missing") return held;
  return err({ code: "permission_not_held", detail: "You do not hold every permission you give." });
}
