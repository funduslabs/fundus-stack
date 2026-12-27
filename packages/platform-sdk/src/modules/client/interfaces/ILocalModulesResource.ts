import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { ICreateLocalModuleArgs } from "./ICreateLocalModuleArgs.ts";
import type { ILocalModule } from "./ILocalModule.ts";
import type { IUpdateLocalModuleArgs } from "./IUpdateLocalModuleArgs.ts";
import type { IVersionedLocalModule } from "./IVersionedLocalModule.ts";

/**
 * The local modules of the signed-in user, `/auth/local-modules`: modules
 * they run on their own machine. Every operation needs
 * `platform.develop_modules` and sees only the user's own modules.
 */
export interface ILocalModulesResource extends IListOperations<ISortedListSelection<object>, ILocalModule> {
  /** `GET /auth/local-modules/{id}`: one local module, with the `etag` a change or a deletion needs. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedLocalModule, IApiError>>;
  /**
   * `POST /auth/local-modules`: enters a module. A slug the user has is a
   * `409` `local_module_slug_taken`, an address that is not `localhost` or
   * `127.0.0.1` with a port a `422`.
   */
  readonly create: (
    input: ICreateLocalModuleArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedLocalModule, IApiError>>;
  /** `PATCH /auth/local-modules/{id}` with `If-Match`: changes the address or switches the module on or off. */
  readonly update: (
    id: string,
    input: IUpdateLocalModuleArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedLocalModule, IApiError>>;
  /** `DELETE /auth/local-modules/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
