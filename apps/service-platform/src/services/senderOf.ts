import type { IMailAddress } from "@fundusstack/server-sdk/mail";

/** `Name <address>`, with the name optionally quoted. */
const NAMED_ADDRESS = /^\s*"?([^"<]*?)"?\s*<([^<>\s]+)>\s*$/u;

/**
 * The sender of `platform.mail.from` as the contract carries it: the address
 * and, for `Name <address>`, the display name.
 *
 * @param from - An address, or `Name <address>`.
 * @returns The address and its optional name.
 */
export function senderOf(from: string): IMailAddress {
  const named = NAMED_ADDRESS.exec(from);
  if (named === null) return { address: from.trim() };
  const [, name = "", address = ""] = named;
  return name.trim() === "" ? { address } : { address, name: name.trim() };
}
