import type { FundusError } from "@fundusstack/core";
import type { FetchFunction } from "./FetchFunction.ts";
import type { JsonApiAnswer } from "./JsonApiAnswer.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { ResourcePage } from "./ResourcePage.ts";
import type { ResourceReading } from "./ResourceReading.ts";

/**
 * The JSON:API client core of one service's SDK: its requests, answers and
 * errors, every error naming the service. The SDK builds its resources on
 * the `openapi-fetch` client of the service's generated types with it.
 */
export interface JsonApiClient {
  /**
   * Wraps `fetch` (the global one by default) so that redirects are
   * refused, an unreachable service is `unavailable` (`503`) and a
   * `FundusError` of the `fetch` itself, also of another copy of
   * `@fundusstack/core`, keeps its code, status and details.
   */
  readonly reach: (fetchFunction?: FetchFunction) => FetchFunction;
  /** Awaits an `openapi-fetch` request; a body that is not JSON is `internal` (`502`). */
  readonly answerOf: <TAnswer>(request: Promise<TAnswer>) => Promise<TAnswer>;
  /**
   * An error answer as `FundusError`: `code` and `detail` of the first
   * JSON:API error object (by HTTP status without one), the status, every
   * error in `details.errors` and `Retry-After` in `details.retryAfter`.
   */
  readonly toError: (response: Response, body: unknown) => FundusError;
  /** The error (`internal`, `502`) for a success answer whose body the operation does not document. */
  readonly malformedAnswer: (operation: string) => FundusError;
  /** A resource object of the expected `type` as its attributes and `id`, flat. */
  readonly toResource: <TResource>(value: unknown, reading: ResourceReading) => TResource;
  /** The `page[after]` cursor of a `links.next` URL; `undefined` without one. */
  readonly nextCursor: (link: string | null | undefined, operation: string) => string | undefined;
  /** Sends a read and returns `data` of the JSON:API document answered, read with `toItem`. */
  readonly readDocument: <TItem>(
    request: () => Promise<JsonApiAnswer>,
    operation: string,
    toItem: (value: unknown) => TItem,
  ) => Promise<TItem>;
  /** Sends a read of one resource and returns it with `toResource`. */
  readonly readResource: <TResource>(
    request: () => Promise<JsonApiAnswer>,
    reading: ResourceReading,
  ) => Promise<TResource>;
  /** Sends the read of one page of a list: each item of `data` read with `toItem`, and the next cursor. */
  readonly readResourcePage: <TItem>(
    request: () => Promise<JsonApiAnswer>,
    operation: string,
    toItem: (value: unknown) => TItem,
  ) => Promise<ResourcePage<TItem>>;
  /** Every item of a cursor-paginated list; a repeated cursor is `internal` (`502`). */
  readonly readPages: <TItem>(
    readPage: (after: string | undefined) => Promise<ResourcePage<TItem>>,
  ) => AsyncGenerator<TItem>;
  /** `list` and `page` of a list, both on the request of one page. */
  readonly listOperations: <TInput, TItem>(
    readPage: (
      input: TInput | undefined,
      after: string | undefined,
      signal: AbortSignal | undefined,
    ) => Promise<ResourcePage<TItem>>,
  ) => ListOperations<TInput, TItem>;
}
