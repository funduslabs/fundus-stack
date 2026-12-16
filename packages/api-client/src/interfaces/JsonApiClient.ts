import type { IResult } from "@fundusstack/core";
import type { ApiError } from "./ApiError.ts";
import type { FetchFunction } from "./FetchFunction.ts";
import type { JsonApiAnswer } from "./JsonApiAnswer.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { ResourcePage } from "./ResourcePage.ts";
import type { ResourceReading } from "./ResourceReading.ts";

/**
 * The JSON:API client core of one service's SDK: its requests, answers and
 * errors, every error naming the service. The SDK builds its resources on
 * the `openapi-fetch` client of the service's generated types with it. Every
 * failure is an `ApiError` in an `IResult`.
 */
export interface JsonApiClient {
  /**
   * Wraps `fetch` (the global one by default) so that redirects are refused
   * and a request that cannot be sent is answered with an error document:
   * `unavailable` (`503`) for an unreachable service, `client_closed_request`
   * (`499`) once its signal aborted, and the code and status of an error
   * with a registry code that the `fetch` failed with.
   */
  readonly reach: (fetchFunction?: FetchFunction) => FetchFunction;
  /** Awaits an `openapi-fetch` request; a body that is not JSON is `internal` (`502`). */
  readonly answerOf: <TAnswer>(request: Promise<TAnswer>) => Promise<IResult<TAnswer, ApiError>>;
  /**
   * The `ApiError` of an error answer: `code` and `detail` of its first error
   * object, the HTTP status, every error object and `Retry-After`.
   */
  readonly toError: (response: Response, body: unknown) => ApiError;
  /** The error (`internal`, `502`) for a success answer whose body the operation does not document. */
  readonly malformedAnswer: (operation: string) => ApiError;
  /** A resource object of the expected `type` as its attributes and `id`, flat. */
  readonly toResource: <TResource>(value: unknown, reading: ResourceReading) => IResult<TResource, ApiError>;
  /** The `page[after]` cursor of a `links.next` URL; `undefined` without one. */
  readonly nextCursor: (
    link: string | null | undefined,
    operation: string,
  ) => IResult<string | undefined, ApiError>;
  /** Sends a read and returns `data` of the JSON:API document answered, read with `toItem`. */
  readonly readDocument: <TItem>(
    request: () => Promise<JsonApiAnswer>,
    operation: string,
    toItem: (value: unknown) => IResult<TItem, ApiError>,
  ) => Promise<IResult<TItem, ApiError>>;
  /** Sends a read of one resource and returns it with `toResource`. */
  readonly readResource: <TResource>(
    request: () => Promise<JsonApiAnswer>,
    reading: ResourceReading,
  ) => Promise<IResult<TResource, ApiError>>;
  /** Sends the read of one page of a list: each item of `data` read with `toItem`, and the next cursor. */
  readonly readResourcePage: <TItem>(
    request: () => Promise<JsonApiAnswer>,
    operation: string,
    toItem: (value: unknown) => IResult<TItem, ApiError>,
  ) => Promise<IResult<ResourcePage<TItem>, ApiError>>;
  /** Every item of a cursor-paginated list; a failed page or a repeated cursor is the last result. */
  readonly readPages: <TItem>(
    readPage: (after: string | undefined) => Promise<IResult<ResourcePage<TItem>, ApiError>>,
  ) => AsyncGenerator<IResult<TItem, ApiError>>;
  /** `list` and `page` of a list, both on the request of one page. */
  readonly listOperations: <TInput, TItem>(
    readPage: (
      input: TInput | undefined,
      after: string | undefined,
      signal: AbortSignal | undefined,
    ) => Promise<IResult<ResourcePage<TItem>, ApiError>>,
  ) => ListOperations<TInput, TItem>;
}
