import type { IMail } from "@fundusstack/server-sdk/mail";
import type { IExchange } from "./IExchange.ts";
import type { IRunningService } from "./IRunningService.ts";

/** What the steps of one scenario share. */
export interface IMailWorld {
  /** The configuration of the service the scenario talks to. */
  service?: IRunningService;
  /** The last mail the scenario built. */
  mail?: IMail;
  /** The mail the scenario last found in Mailpit: the Mailpit and its ID there. */
  received?: { readonly mailServer: "plain" | "auth" | "chaos"; readonly id: string };
  /** What the client of the platform answered last. */
  clientAnswer?: { readonly isOk: boolean; readonly code?: string; readonly contractVersion?: string };
  /** The lines of every log file of the service, once a step read them. */
  logLines?: readonly string[];
  /** The exchanges of the scenario, the last one last. */
  exchanges: IExchange[];
}
