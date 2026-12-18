import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListOperations, IRequestSettings, ISortedListSelection } from "@fundusstack/api-client";
import type { CreateLocalModuleInput } from "./CreateLocalModuleInput.ts";
import type { LocalModule } from "./LocalModule.ts";
import type { UpdateLocalModuleInput } from "./UpdateLocalModuleInput.ts";
import type { VersionedLocalModule } from "./VersionedLocalModule.ts";

/**
 * The local modules of the signed-in user, `/auth/local-modules`: modules
 * they run on their own machine. Every operation needs
 * `platform.develop_modules` and sees only the user's own modules.
 */
export interface LocalModulesResource extends IListOperations<ISortedListSelection<object>, LocalModule> {
  /**
   * `POST /auth/local-modules`: enters a module. A slug the user has is a
   * `409` `local_module_slug_taken`, an address that is not `localhost` or
   * `127.0.0.1` with a port a `422`.
   */
  readonly create: (
    input: CreateLocalModuleInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedLocalModule, IApiError>>;
  /** `PATCH /auth/local-modules/{id}` with `If-Match`: changes the address or switches the module on or off. */
  readonly update: (
    id: string,
    input: UpdateLocalModuleInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedLocalModule, IApiError>>;
  /** `DELETE /auth/local-modules/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
