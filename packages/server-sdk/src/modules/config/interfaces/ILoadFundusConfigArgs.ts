import type { z } from "zod";

/**
 * What {@link loadFundusConfig} needs to read one section of `fundus.config.yaml`.
 */
export interface ILoadFundusConfigArgs<TSchema extends z.ZodType> {
  /** The zod schema of the section; its output is what the caller gets. */
  readonly schema: TSchema;
  /** The top-level key of the section, e.g. `platform`. */
  readonly section: string;
  /** The key the section had before it was renamed: a file that has only this one is refused with the new name. */
  readonly formerSection?: string;
  /** Path of the file; defaults to `FUNDUS_CONFIG`, then `fundus.config.yaml` in the working directory. */
  readonly path?: string;
  /** Environment that `${env:NAME}` references read; defaults to `process.env`. */
  readonly environment?: Readonly<Record<string, string | undefined>>;
}
