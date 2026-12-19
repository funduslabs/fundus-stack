import type { Transporter } from "nodemailer";

/**
 * The nodemailer transport of the service, created once at start.
 */
export type IMailTransport = Transporter;
