import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { ISecretResolveContext } from "../../secrets/interfaces/ISecretResolveContext.ts";
import type { IListSecretEntriesArgs } from "./IListSecretEntriesArgs.ts";
import type { ISecretEntryPage } from "./ISecretEntryPage.ts";
import type { ISecretLocation } from "./ISecretLocation.ts";
import type { ISecretSourceResult } from "./ISecretSourceResult.ts";
import type { ISecretSourceStatus } from "./ISecretSourceStatus.ts";

/** The client of one secret source, made by `createSecretSourceClient`. */
export interface ISecretSourceClient {
  /** The `aud` of every token the client sends: the URL of the source. */
  readonly audience: string;
  /** `GET /status`: whether the source can serve, for "Test connection". */
  status(context: ISecretResolveContext): Promise<IResult<ISecretSourceStatus, IError>>;
  /** `GET /secret-entries`: one page of the entries one level below a path. */
  listSecretEntries(
    input: IListSecretEntriesArgs,
    context: ISecretResolveContext,
  ): Promise<IResult<ISecretEntryPage, IError>>;
  /**
   * `POST /secret-resolutions`: the values of secrets, one result per
   * location in the same order, in batches of 100. Fails as a whole only when
   * the source cannot answer.
   */
  resolve(
    locations: readonly ISecretLocation[],
    context: ISecretResolveContext,
  ): Promise<IResult<readonly ISecretSourceResult[], IError>>;
}
