import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parse } from "yaml";

/**
 * Parses a YAML document.
 *
 * @param text - The YAML text.
 * @returns The parsed value, or the error of the parser.
 */
export function parseYaml(text: string): IResult<unknown, unknown> {
  try {
    return ok(parse(text));
  } catch (error) {
    return err(error);
  }
}
