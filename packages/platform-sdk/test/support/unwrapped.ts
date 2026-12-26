import type { IApiError } from "@fundusstack/platform-sdk/api";
import { FundusError, type IResult } from "@fundusstack/platform-sdk/core";

/** The value type of a result. */
type ValueOf<TResult> = TResult extends { readonly isOk: true; readonly value: infer TValue }
  ? TValue
  : TResult extends { readonly isOk: false }
    ? never
    : TResult;

/** A client whose methods give the values of their results and throw their errors. */
export type Unwrapped<T> = T extends (...args: infer TArgs) => Promise<infer TResult>
  ? (...args: TArgs) => Promise<ValueOf<TResult>>
  : T extends (...args: infer TArgs) => AsyncIterable<infer TResult>
    ? (...args: TArgs) => AsyncIterable<ValueOf<TResult>>
    : T extends (...args: infer TArgs) => infer TReturn
      ? (...args: TArgs) => TReturn
      : T extends object
        ? { readonly [K in keyof T]: Unwrapped<T[K]> }
        : T;

/** Whether a value is a result. */
function isResult(value: unknown): value is IResult<unknown, IApiError> {
  return typeof value === "object" && value !== null && "isOk" in value && typeof value.isOk === "boolean";
}

/** The value of a result, or its error thrown as the `FundusError` the SDK threw before it returned results. */
export function valueOf<TValue>(result: IResult<TValue, IApiError>): TValue {
  if (result.isOk) return result.value;
  const { code, detail, status, errors, retryAfter, cause } = result.error;
  throw new FundusError(code, detail, {
    status,
    details: { errors, ...(retryAfter === undefined ? {} : { retryAfter }) },
    ...(cause === undefined ? {} : { cause }),
  });
}

/** Unwraps every item of an iteration of results. */
async function* unwrapItems(items: AsyncIterable<unknown>): AsyncGenerator {
  for await (const item of items) yield isResult(item) ? valueOf(item) : item;
}

/**
 * Wraps a client of the SDK for the tests: each method gives the value of
 * its result and throws its error as a `FundusError`, and each list
 * iteration yields values, so the tests check values and errors directly.
 */
export function unwrapped<T extends object>(target: T): Unwrapped<T> {
  return new Proxy(target, {
    get(object, key, receiver) {
      const member: unknown = Reflect.get(object, key, receiver);
      if (typeof member === "function") {
        return (...args: unknown[]) => {
          const returned: unknown = member.apply(object, args);
          if (returned instanceof Promise) {
            return returned.then((value: unknown) => (isResult(value) ? valueOf(value) : value));
          }
          if (typeof returned === "object" && returned !== null && Symbol.asyncIterator in returned) {
            return unwrapItems(returned as AsyncIterable<unknown>);
          }
          return returned;
        };
      }
      return typeof member === "object" && member !== null ? unwrapped(member) : member;
    },
  }) as Unwrapped<T>;
}
