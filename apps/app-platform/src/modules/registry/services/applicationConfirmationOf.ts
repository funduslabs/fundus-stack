import type { IConfirmation } from "../../../interfaces/IConfirmation.ts";
import { APPLICATION_ACTION_TEXTS } from "../constants/APPLICATION_ACTION_TEXTS.ts";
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
  t,
  application,
  run,
}: IApplicationConfirmationOfArgs): IConfirmation {
  const name = application.clientName ?? application.id;
  const action = applicationActionOf(application.status);
  const texts = APPLICATION_ACTION_TEXTS[action];
  const hosts = redirectHostsOf(application);
  return {
    title: t(texts.title, { name }),
    description: t(texts.description, { name }),
    details: [
      t("applicationsClientId", { id: application.id }),
      ...(hosts.length === 0 ? [] : [t("applicationsRedirectsTo", { hosts: hosts.join(", ") })]),
    ],
    confirm: t(texts.button),
    isDanger: action === "block",
    run,
  };
}
