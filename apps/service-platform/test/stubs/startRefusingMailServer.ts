import { createServer, type Server } from "node:net";
import type { AddressInfo } from "node:net";
import { privateAddressOfHost } from "../support/wayOut/privateAddressOfHost.ts";

/** The recipient of an `RCPT TO` command. */
const RECIPIENT = /<([^>]*)>/u;

/**
 * Starts an SMTP server on a free port of the private address of this
 * machine, which the platform's container reaches, that refuses every
 * recipient and, as real mail servers do, repeats the address in its
 * answer.
 */
export async function startRefusingMailServer(): Promise<{
  readonly server: Server;
  readonly host: string;
  readonly port: number;
}> {
  const server = createServer((socket) => {
    socket.setEncoding("utf8");
    socket.on("error", () => socket.destroy());
    socket.write("220 refusing.test ESMTP\r\n");
    socket.on("data", (data: string) => {
      for (const line of data.split("\r\n").filter((part) => part !== "")) {
        if (line.startsWith("RCPT")) {
          const address = RECIPIENT.exec(line)?.[1] ?? "";
          socket.write(`550 5.1.1 <${address}>: Recipient address rejected\r\n`);
        } else if (line.startsWith("QUIT")) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      }
    });
  });
  const host = privateAddressOfHost();
  await new Promise<void>((resolve) => server.listen(0, host, resolve));
  return { server, host, port: (server.address() as AddressInfo).port };
}
