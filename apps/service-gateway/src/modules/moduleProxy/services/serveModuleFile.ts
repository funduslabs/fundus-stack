import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { recordAccessTarget } from "../../../accessLog/recordAccessTarget.ts";
import { suspendedAnswer } from "../../../addressing/suspendedAnswer.ts";
import { lookupModuleChecks } from "../../../services/lookupModuleChecks.ts";
import { lookupModules } from "../../../services/lookupModules.ts";
import { CACHE_CONTROL } from "../constants/CACHE_CONTROL.ts";
import { HASHED_FILE_NAME } from "../constants/HASHED_FILE_NAME.ts";
import type { IFetchAndAnswerArgs } from "../interfaces/IFetchAndAnswerArgs.ts";
import type { IModuleFileRequest } from "../interfaces/IModuleFileRequest.ts";
import type { IServeModuleFileArgs } from "../interfaces/IServeModuleFileArgs.ts";
import { answerOfCachedFile } from "./answerOfCachedFile.ts";
import { answerOfModuleFile } from "./answerOfModuleFile.ts";
import { contentTypeOfModuleFile } from "./contentTypeOfModuleFile.ts";
import { fetchModuleFile } from "./fetchModuleFile.ts";
import { moduleFileOf } from "./moduleFileOf.ts";
import { useAddressBook } from "../../../clients/useAddressBook.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useModuleFileCache } from "../clients/useModuleFileCache.ts";

/** The answer for every module and file a tenant does not have, and on every address but a tenant's. */
const NOT_FOUND: IRequestError = { code: "not_found", detail: "No such module file." } as const;

/**
 * The module proxy (note "Module federation", Module proxy): serves a file
 * of a module of the tenant at `/_modules/<slug>/<path>` from the tenant's
 * own origin, fetched from `<module url>/<path>` (`fetchModuleFile`). Only
 * for the user session of the tenant of the host (`401`); the modules come
 * from `service-platform` in the order of the module list, so a module that
 * is not in it, also of a product that is not enabled, is `404`. The gateway
 * checks no permission, version or license: every user of the tenant loads
 * every module's configuration, whose `isEnabled` decides. It serves only
 * JavaScript, CSS, JSON, fonts and images, and does not look into them.
 *
 * The entry and every other file without a content hash in its name are
 * fetched every time, so a new build is live on the next page load. A file
 * with one is kept in Valkey per tenant and module and served from there.
 *
 * At `/_modules/_check/<slug>/<path>` it serves a customer module of the
 * tenant whether it is switched on or off, for the checks the administration
 * runs before switching it on: only to a user who holds
 * `platform.manage_modules` (the platform's lookup `module-checks`, else
 * `403`), every file fetched afresh, never kept and `no-store`.
 *
 * @param args - The application, the event and the request.
 * @returns The answer, or why there is none.
 */
export async function serveModuleFile(args: IServeModuleFileArgs): Promise<IResult<Response, IRequestError>> {
  const { fields } = args;
  const method = fields.request.method;
  const file = moduleFileOf({ method, path: args.event.url.pathname, rawPath: args.rawPath });
  if (!file.isOk) return file;
  const address = await useAddressBook().addressOf(fields);
  if (address?.address !== "tenant") return err(NOT_FOUND);
  recordAccessTarget(args.event, { tenantId: address.tenantId });
  const { isSuspended, endedDemo } = address;
  if (isSuspended) return ok(suspendedAnswer({ method, path: args.event.url.pathname, endedDemo }));
  return file.value.isCheck ? serveFileForCheck(args, file.value) : serveFileOfModuleList(args, file.value);
}

/** A file of a module of the tenant's module list: from the cache, else from the module's server. */
async function serveFileOfModuleList(
  args: IServeModuleFileArgs,
  file: IModuleFileRequest,
): Promise<IResult<Response, IRequestError>> {
  const method = args.fields.request.method;
  const lookup = await lookupModules(args);
  if (!lookup.isOk) return lookup;
  const { tenantId } = lookup.value;
  const module = lookup.value.modules.find((candidate) => candidate.slug === file.slug);
  const contentType = contentTypeOfModuleFile(file.path);
  if (module === undefined || contentType === undefined) return err(NOT_FOUND);
  const key = { tenantId, slug: module.slug, path: file.path };
  const isHashed = HASHED_FILE_NAME.test(file.path);
  const cached = isHashed ? await useModuleFileCache().read(key) : undefined;
  if (cached !== undefined) return ok(answerOfCachedFile(cached, { method, contentType }));
  const cache = isHashed ? useModuleFileCache() : undefined;
  return fetchAndAnswer(args, {
    module,
    tenantId,
    file,
    contentType,
    isHashed,
    cache,
    cacheControl: isHashed ? CACHE_CONTROL.hashed : CACHE_CONTROL.revalidated,
  });
}

/** A file of a customer module of the tenant, switched on or off, for its checks: always from the module's server. */
async function serveFileForCheck(
  args: IServeModuleFileArgs,
  file: IModuleFileRequest,
): Promise<IResult<Response, IRequestError>> {
  const lookup = await lookupModuleChecks(args);
  if (!lookup.isOk) return lookup;
  const found = lookup.value.modules.find((candidate) => candidate.slug === file.slug);
  const contentType = contentTypeOfModuleFile(file.path);
  if (found === undefined || contentType === undefined) return err(NOT_FOUND);
  return fetchAndAnswer(args, {
    module: { ...found, source: "tenant" },
    tenantId: lookup.value.tenantId,
    file,
    contentType,
    // Nothing is revalidated: no conditional request goes to the module's server.
    isHashed: true,
    cache: undefined,
    cacheControl: CACHE_CONTROL.checked,
  });
}

/** Fetches the file from the module's server and answers with it. */
async function fetchAndAnswer(
  args: IServeModuleFileArgs,
  input: IFetchAndAnswerArgs,
): Promise<IResult<Response, IRequestError>> {
  const method = args.fields.request.method;
  const { module, tenantId, file } = input;
  const upstream = await fetchModuleFile({
    ...args,
    module,
    tenantId,
    path: file.path,
    method,
    isHashed: input.isHashed,
  });
  if (!upstream.isOk) return upstream;
  return answerOfModuleFile({
    upstream: upstream.value,
    method,
    contentType: input.contentType,
    key: { tenantId, slug: module.slug, path: file.path },
    cache: input.cache,
    cacheControl: input.cacheControl,
    idleTimeoutMs: useGatewayConfig().durations.forwardIdleTimeout,
  });
}
