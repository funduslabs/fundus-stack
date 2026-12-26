import { err, FundusError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { SESSION_ENDED_CODES } from "../constants/SESSION_ENDED_CODES.ts";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IHostSession } from "../interfaces/IHostSession.ts";
import type { IWatchAccessArgs } from "../interfaces/IWatchAccessArgs.ts";
import { readModules } from "./readModules.ts";
import { readSession } from "./readSession.ts";

/**
 * One comparison of the session and the modules with those the page
 * started with. A failure is ignored until the next check, except that a
 * session or tenant that is gone restarts the page.
 *
 * @param input The arguments of `watchAccess`.
 * @param stop Ends the checks.
 * @returns The comparison, which resolves to the error of a failed check.
 */
export function createAccessCompare(
  input: IWatchAccessArgs,
  stop: () => void,
): () => Promise<IResult<void, unknown>> {
  const identity = identityOf(input.session);
  const startedModules = modulesOf(input.modules);
  let permissions = permissionsOf(input.session);
  let haveModulesChanged = false;
  return async () => {
    try {
      const session = await readSession(input.fetch, navigator.language);
      if (identityOf(session) !== identity) return restartWith(input, stop);
      if (permissionsOf(session) !== permissions) {
        permissions = permissionsOf(session);
        input.onPermissions(session.permissions);
      }
      if (!haveModulesChanged && modulesOf(await readModules(input.fetch)) !== startedModules) {
        haveModulesChanged = true;
        input.onModules();
      }
      return ok(undefined);
    } catch (error) {
      if (isSessionEnded(error)) restartWith(input, stop);
      return err(error);
    }
  };
}

/** Whether an error means that the session or the tenant is gone. */
function isSessionEnded(error: unknown): boolean {
  return error instanceof FundusError && SESSION_ENDED_CODES.some((code) => code === error.code);
}

/** Restarts the page once: no check runs after it. */
function restartWith(input: IWatchAccessArgs, stop: () => void): IResult<void, never> {
  stop();
  input.onRestart();
  return ok(undefined);
}

/** The user and the tenant the host was started with. */
function identityOf(session: IHostSession): string {
  return JSON.stringify([session.principal.id, session.tenant.id]);
}

/** The effective permissions, in any order. */
function permissionsOf(session: IHostSession): string {
  return JSON.stringify([...session.permissions].toSorted());
}

/** The modules of the list, in its order. */
function modulesOf(modules: readonly IHostModule[]): string {
  return JSON.stringify(modules.map(({ slug, name, position }) => [slug, name, position]));
}
