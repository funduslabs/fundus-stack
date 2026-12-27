import { readFileSync } from "node:fs";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Reads a UTF-8 text file.
 *
 * @param path - The path of the file.
 * @returns The text, or the error of the file system.
 */
export function readTextFile(path: string): IResult<string, unknown> {
  try {
    return ok(readFileSync(path, "utf8"));
  } catch (error) {
    return err(error);
  }
}
