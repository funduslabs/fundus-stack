import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateSecretBindingArgs } from "./ICreateSecretBindingArgs.ts";
import type { ISecretBinding } from "./ISecretBinding.ts";
import type { ISecretBindingFilter } from "./ISecretBindingFilter.ts";

/**
 * Which service uses which secret, `/secret-bindings`. A service sees its
 * own bindings, a person those of the secrets they may see. The objects of a
 * product are bound with `createSecretBinder`.
 */
export interface ISecretBindingsResource extends IListOperations<
  ISortedListSelection<ISecretBindingFilter>,
  ISecretBinding
> {
  /**
   * `POST /secret-bindings`; needs `use` on the secret. `409`
   * `secret_binding_exists` when the service has it already, `422` when there
   * is no such secret or the caller may not see it.
   */
  readonly create: (
    input: ICreateSecretBindingArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<ISecretBinding, IApiError>>;
  /** `DELETE /secret-bindings/{id}`: the service can no longer resolve the secret through it. */
  readonly delete: (id: string, options?: IRequestSettings) => Promise<IResult<void, IApiError>>;
}
