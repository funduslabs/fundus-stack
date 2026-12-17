import type { IConfirmation } from "../../../interfaces/IConfirmation.ts";
import { applicationActionOf } from "./applicationActionOf.ts";
import type { IApplicationConfirmationOfArgs } from "../interfaces/IApplicationConfirmationOfArgs.ts";
import { redirectHostsOf } from "./redirectHostsOf.ts";

/**
 * The question before a block or unblock, naming the application by name,
 * client id and redirect hosts: registration is open, so two applications
 * can share a name (ADR G-0012 §7.4).
 *
 * @param args The texts, the application and the change.
 * @returns The question.
 */
export function applicationConfirmationOf({
  i18n,
  application,
  run,
}: IApplicationConfirmationOfArgs): IConfirmation {
  const name = application.clientName ?? application.id;
  const action = applicationActionOf(application.status);
  const hosts = redirectHostsOf(application);
  return {
    title: i18n.t(`applications.${action}Title`, { name }),
    description: i18n.t(`applications.${action}Description`, { name }),
    details: [
      i18n.t("applications.clientId", { id: application.id }),
      ...(hosts.length === 0 ? [] : [i18n.t("applications.redirectsTo", { hosts: hosts.join(", ") })]),
    ],
    confirm: i18n.t(`applications.${action}`),
    isDanger: action === "block",
    run,
  };
}
