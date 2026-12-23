import type { Transporter } from "nodemailer";
import type { ISentMails } from "./ISentMails.ts";

/** What `acceptMail` needs: the request, the signing secret, the transport and the memory of sent mails. */
export interface IAcceptMailArgs {
  /** The request `POST /mails`. */
  readonly request: Request;
  /** The signing secret of the configuration. */
  readonly secret: string;
  /** The SMTP transport. */
  readonly transport: Transporter;
  /** The IDs this replica sent. */
  readonly sentMails: ISentMails;
}
