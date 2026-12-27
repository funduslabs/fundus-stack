/**
 * A step function whose `length` is `arity`. Cucumber runs a step function
 * only when its `length` is the number of the step's parameters (or one
 * more, for a callback); a function that takes them as one rest parameter
 * has the `length` `0`, so it states the number here.
 *
 * @param step - The step function, which takes the step's parameters as a rest parameter.
 * @param arity - The number of the step's parameters, a doc string or data table included.
 * @returns The same function, with `length` set to `arity`.
 */
export function withArity<TStep extends (...args: readonly never[]) => unknown>(
  step: TStep,
  arity: number,
): TStep {
  return Object.defineProperty(step, "length", { value: arity });
}
