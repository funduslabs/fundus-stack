import type { ICreateSecretBinderArgs } from "../interfaces/ICreateSecretBinderArgs.ts";
import type { ISecretBinder } from "../interfaces/ISecretBinder.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import { createPlatformApi } from "./createPlatformApi.ts";
import { createSecretBindingsResource } from "./createSecretBindingsResource.ts";
import { saveSecretObject } from "./saveSecretObject.ts";
import { settleAllSecretObjects } from "./settleAllSecretObjects.ts";
import { settleSecretObject } from "./settleSecretObject.ts";

/**
 * Creates the helper that keeps the bindings of a service in step with the
 * `secret://…` references of its objects: it binds them for the user who
 * saves an object and ends the bindings no object needs any more. An object
 * may reference several secrets, and one secret in several fields, which is
 * one binding.
 *
 * @param input - The platform's URL, the service and how it reads the references of its objects.
 * @returns The helper; one per process.
 */
export function createSecretBinder(input: ICreateSecretBinderArgs): ISecretBinder {
  const { credentials, serviceAccountId: _id, readReferences: _read, ...connection } = input;
  const context: ISecretBinderContext = {
    input,
    bindingsOf: (tenantId, user) =>
      createSecretBindingsResource(
        createPlatformApi({ ...connection, transport: user ?? credentials.forTenant(tenantId), tenantId }),
      ),
  };
  return {
    save: (object) => saveSecretObject(context, object),
    settle: (object) => settleSecretObject(context, object),
    settleAll: (tenant) => settleAllSecretObjects(context, tenant),
  };
}
