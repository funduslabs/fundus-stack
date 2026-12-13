/** The result of a Standard Schema: the validated value, or the issues. */
type IStandardResult<TOutput> =
  | { readonly value: TOutput; readonly issues?: undefined }
  | { readonly issues: readonly { readonly message: string }[] };

/**
 * A schema of any library that implements Standard Schema
 * (https://standardschema.dev), such as zod, Valibot or ArkType. The module
 * SDK validates the `meta` of plugins with it.
 */
export interface IStandardSchema<TInput = unknown, TOutput = TInput> {
  /** The Standard Schema properties. */
  readonly "~standard": {
    /** The version of Standard Schema, `1`. */
    readonly version: 1;
    /** The library that implements the schema. */
    readonly vendor: string;
    /** Validates a value, synchronously or asynchronously. */
    readonly validate: (value: unknown) => IStandardResult<TOutput> | Promise<IStandardResult<TOutput>>;
    /** The input and output types, for inference only. */
    readonly types?: { readonly input: TInput; readonly output: TOutput } | undefined;
  };
}
