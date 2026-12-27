import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceChanges } from "../interfaces/ISecretSourceChanges.ts";
import type { IUpdateSecretSourceArgs } from "../interfaces/IUpdateSecretSourceArgs.ts";
import { sourceUrlOf } from "./sourceUrlOf.ts";

/**
 * What an update changes: the attributes that differ from the stored ones.
 *
 * @param source - The source as read.
 * @param attributes - The requested attributes.
 * @returns The changes of the row, or `422` for a URL a tenant may not register.
 */
export function sourceChangesOf(
  source: ISecretSource,
  attributes: IUpdateSecretSourceArgs["attributes"],
): IResult<ISecretSourceChanges, IRequestError> {
  const {
    name = source.name,
    isMtlsEnabled = source.isMtlsEnabled,
    configurationUrl = source.configurationUrl,
  } = attributes;
  const url = sourceUrlOf({ url: attributes.url ?? source.url, isMtlsEnabled });
  if (!url.isOk) return url;
  return ok({
    ...(name === source.name ? {} : { name }),
    ...(url.value === source.url ? {} : { url: url.value }),
    ...(isMtlsEnabled === source.isMtlsEnabled ? {} : { isMtlsEnabled }),
    ...(configurationUrl === source.configurationUrl ? {} : { configurationUrl }),
  });
}
