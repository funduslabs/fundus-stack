import type { IMediaType } from "../interfaces/IMediaType.ts";

/**
 * Splits a media type such as `application/vnd.api+json; ext="…"` into its
 * lower-cased essence and its parameter names.
 */
export function parseMediaType(text: string): IMediaType {
  const [essence = "", ...parameters] = text.split(";").map((part) => part.trim());
  return {
    essence: essence.toLowerCase(),
    parameters: parameters
      .filter((parameter) => parameter !== "")
      .map((parameter) => (parameter.split("=")[0] ?? "").trim().toLowerCase()),
  };
}
