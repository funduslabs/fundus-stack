import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICheckArgs } from "./ICheckArgs.ts";
import type { IRelationshipDeletion } from "./IRelationshipDeletion.ts";
import type { IEvaluateArgs } from "./IEvaluateArgs.ts";
import type { IListRelationshipsArgs } from "./IListRelationshipsArgs.ts";
import type { IListResourcesArgs } from "./IListResourcesArgs.ts";
import type { IRelationship } from "./IRelationship.ts";
import type { IRelationshipsWritten } from "./IRelationshipsWritten.ts";
import type { IUpdateRelationshipsArgs } from "./IUpdateRelationshipsArgs.ts";

/** The platform's authorisation API, `/api/platform/v1/authz`. */
export interface IAuthzResource {
  /**
   * 1 to 500 checks; one `allowed` per check, in order. `POST /authz/evaluations`,
   * or `POST /authz/subject-evaluations` when a check names a `subject`, which
   * needs `platform.check_access`, also for the caller itself.
   */
  readonly evaluate: (input: IEvaluateArgs) => Promise<IResult<readonly boolean[], IApiError>>;
  /** One check, asked as `evaluate` asks. */
  readonly check: (input: ICheckArgs) => Promise<IResult<boolean, IApiError>>;
  /**
   * Every id the subject has the permission on, page by page: `GET /authz/resources`
   * for the caller, `GET /authz/subject-resources` with a `subject`.
   */
  readonly listResources: (input: IListResourcesArgs) => AsyncIterable<IResult<string, IApiError>>;
  /** `GET /authz/relationships`: every matching relationship, page by page. */
  readonly listRelationships: (
    input?: IListRelationshipsArgs,
  ) => AsyncIterable<IResult<IRelationship, IApiError>>;
  /** `POST /authz/relationship-updates`: an atomic batch in the service's namespace, with its own JWT. */
  readonly updateRelationships: (
    input: IUpdateRelationshipsArgs,
  ) => Promise<IResult<IRelationshipsWritten, IApiError>>;
  /** `DELETE /authz/relationships`: every relationship matching the filter, with the service's own JWT. */
  readonly deleteRelationships: (
    input: IRelationshipDeletion,
  ) => Promise<IResult<IRelationshipsWritten, IApiError>>;
}
