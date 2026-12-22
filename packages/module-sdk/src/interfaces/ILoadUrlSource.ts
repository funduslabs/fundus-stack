import type { ILoadUrlSourceArgs } from "./ILoadUrlSourceArgs.ts";
import type { IUrlSourceContent } from "./IUrlSourceContent.ts";

/**
 * The value of a plugin of `platformUrlSources`: loads the addresses of the
 * source for the signed-in user. It rejects when it cannot; the field is
 * then a plain URL input.
 */
export interface ILoadUrlSource {
  (args: ILoadUrlSourceArgs): Promise<IUrlSourceContent>;
}
