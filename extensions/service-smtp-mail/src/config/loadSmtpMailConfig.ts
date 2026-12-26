import { loadFundusConfig } from "@fundusstack/server-sdk/config";
import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import { SLUG } from "../constants/SLUG.ts";
import type { ISmtpMailConfig } from "../interfaces/ISmtpMailConfig.ts";
import { smtpMailConfigSchema } from "../schemas/smtpMailConfigSchema.ts";

/**
 * The section `extensions` with the entry of this service. `loadFundusConfig`
 * reads only top-level sections, so the service reads `extensions` and
 * validates its own entry; the entries of other extensions are left alone.
 */
const extensionsSectionSchema = z.looseObject({ [SLUG]: smtpMailConfigSchema });

/**
 * Reads `extensions.smtp-mail` of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory), with its secret
 * references resolved, and fails fast when it is invalid.
 *
 * @returns The configuration of the service, or `invalid_config` when the file or its entry is invalid.
 */
export function loadSmtpMailConfig(): IResult<ISmtpMailConfig, IError<"invalid_config">> {
  const config = loadFundusConfig({ schema: extensionsSectionSchema, section: "extensions" });
  return config.isOk ? ok(config.value[SLUG]) : config;
}
