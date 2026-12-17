import { readRequestFields, toHttpError } from "@fundusstack/server";
import { defineMiddleware } from "nitro";
import { rawPathOf } from "../forwarding/rawPathOf.ts";
import { MODULE_FILE_PATH } from "../modules/moduleProxy/constants/MODULE_FILE_PATH.ts";
import { serveModuleFile } from "../modules/moduleProxy/services/serveModuleFile.ts";
import { readApplicationContext } from "../readApplicationContext.ts";

/**
 * The module proxy: answers every request below `/_modules/`, in any
 * spelling, with a file of a module of the tenant (see `serveModuleFile`),
 * and passes every other request on to the forwarding.
 */
export default defineMiddleware(async (event, next) => {
  const rawPath = rawPathOf(event);
  if (!MODULE_FILE_PATH.test(event.url.pathname) && !MODULE_FILE_PATH.test(rawPath)) return next();
  const fields = readRequestFields(event);
  if (!fields.isOk) throw toHttpError(fields.error);
  const answer = await serveModuleFile({
    application: readApplicationContext(event),
    event,
    fields: fields.value,
    rawPath,
  });
  if (!answer.isOk) throw toHttpError(answer.error);
  return answer.value;
});
