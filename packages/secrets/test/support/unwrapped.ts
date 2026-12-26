import { FundusError, type IError, type IResult } from "@fundusstack/platform-sdk/core";

/** The value type of a result. */
type ValueOf<TResult> = TResult extends { readonly isOk: true; readonly value: infer TValue }
  ? TValue
  : TResult extends { readonly isOk: false }
    ? never
    : TResult;

/** A function or object whose results are replaced by their values and thrown errors. */
export type Unwrapped<T> = T extends (...args: infer TArgs) => Promise<infer TResult>
  ? (...args: TArgs) => Promise<UnwrappedValue<ValueOf<TResult>>>
  : T extends (...args: infer TArgs) => infer TResult
    ? (...args: TArgs) => UnwrappedValue<ValueOf<TResult>>
    : T;

/** A value whose methods are unwrapped too, when it has any; binary data is plain data. */
type UnwrappedValue<T> = T extends ArrayBufferView
  ? T
  : T extends object
    ? { [K in keyof T]: T[K] extends (...args: never[]) => unknown ? Unwrapped<T[K]> : T[K] }
    : T;

/** Whether a value is a result. */
function isResult(value: unknown): value is IResult<unknown, IError> {
  return typeof value === "object" && value !== null && "isOk" in value && typeof value.isOk === "boolean";
}

/** Whether an object has own methods, like a client; plain data (a key ring, a Buffer) has none. */
function hasMethods(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).some((member) => typeof member === "function")
  );
}

/** The value of a result, or its error thrown as the `FundusError` the package threw before it returned results. */
export function valueOf<TValue>(result: IResult<TValue, IError>): TValue {
  if (result.isOk) return result.value;
  throw new FundusError(result.error.code, result.error.detail, { cause: result.error.cause });
}

/** A returned value unwrapped: a result's value, with the methods of a returned object unwrapped too. */
function unwrapValue(value: unknown): unknown {
  const plain = isResult(value) ? valueOf(value) : value;
  if (!hasMethods(plain)) return plain;
  return Object.fromEntries(
    Object.entries(plain).map(([key, member]) => [
      key,
      typeof member === "function" ? unwrapped(member as (...args: unknown[]) => unknown) : member,
    ]),
  );
}

/**
 * Wraps a function of the package for the tests: it returns the value of
 * its result and throws its error as a `FundusError`, and the methods of a
 * returned object (a client, a store) do the same.
 */
export function unwrapped<T extends (...args: never[]) => unknown>(fn: T): Unwrapped<T> {
  return ((...args: Parameters<T>) => {
    const returned = fn(...args);
    return returned instanceof Promise ? returned.then(unwrapValue) : unwrapValue(returned);
  }) as Unwrapped<T>;
}
