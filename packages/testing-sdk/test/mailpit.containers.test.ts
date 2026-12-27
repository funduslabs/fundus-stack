import { connect } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  deleteMail,
  type IMailpitEndpoint,
  readMail,
  searchMails,
  type IStartedContainer,
  startMailpit,
  waitForMail,
} from "@fundusstack/testing-sdk/environment";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let mailpit: IStartedContainer<IMailpitEndpoint>;

beforeAll(async () => {
  mailpit = await startMailpit();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await mailpit?.container.stop();
});

/** Sends a mail through Mailpit's send API, as a service would over SMTP. */
async function sendMail(to: string, subject: string): Promise<void> {
  const response = await fetch(new URL("/api/v1/send", mailpit.endpoint.apiUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      From: { Email: "noreply@fundus.test" },
      To: [{ Email: to }],
      Subject: subject,
      Text: `Text of ${subject}`,
      HTML: `<p>HTML of ${subject}</p>`,
    }),
  });
  expect(response.status).toBe(200);
}

describe("startMailpit", () => {
  it("exposes the SMTP port and the HTTP API", () => {
    expect(mailpit.endpoint.smtpPort).toBeGreaterThan(0);
    expect(mailpit.endpoint.apiUrl).toMatch(/^http:\/\//u);
  });
});

describe("the Mailpit helpers", () => {
  it("find, read and delete the mail to an address", async () => {
    await sendMail("ada@fundus.test", "Welcome");
    await sendMail("grace@fundus.test", "Welcome");

    const mail = await waitForMail({ mailpit: mailpit.endpoint, to: "ada@fundus.test", subject: "Welcome" });
    expect(mail).toMatchObject({
      subject: "Welcome",
      to: ["ada@fundus.test"],
      text: expect.stringContaining("Text of Welcome"),
      html: expect.stringContaining("<p>HTML of Welcome</p>"),
    });
    expect(await readMail(mailpit.endpoint, mail.id)).toEqual(mail);

    await deleteMail(mailpit.endpoint, mail.id);
    expect(await searchMails(mailpit.endpoint, "ada@fundus.test")).toEqual([]);
    expect(await searchMails(mailpit.endpoint, "grace@fundus.test")).toHaveLength(1);
  });

  it("gives up waiting for a mail that never comes", async () => {
    await expect(
      waitForMail({ mailpit: mailpit.endpoint, to: "nobody@fundus.test", subject: "Never", timeoutMs: 200 }),
    ).rejects.toThrow(/nobody@fundus\.test/u);
  });

  it("fails on a message Mailpit does not have", async () => {
    await expect(readMail(mailpit.endpoint, "missing")).rejects.toThrow(/404/u);
  });
});

/** The answers of an SMTP server to a dialog that names one recipient. */
async function answersOf(port: number, recipient: string): Promise<string> {
  const commands = [
    "EHLO test\r\n",
    "MAIL FROM:<noreply@fundus.test>\r\n",
    `RCPT TO:<${recipient}>\r\n`,
    "QUIT\r\n",
  ];
  return new Promise((resolve, reject) => {
    let answers = "";
    const socket = connect(port, "127.0.0.1");
    socket.on("data", (data) => {
      answers += data.toString();
      const next = commands.shift();
      if (next !== undefined) socket.write(next);
    });
    socket.on("end", () => resolve(answers));
    socket.on("error", reject);
  });
}

describe("startMailpit with refusesRecipients", () => {
  it(
    "answers every recipient with 550",
    async () => {
      const refusing = await startMailpit({ shouldRefuseRecipients: true });
      try {
        expect(await answersOf(refusing.endpoint.smtpPort, "carol@mail.test")).toMatch(/^550 /mu);
      } finally {
        await refusing.container.stop();
      }
    },
    CONTAINER_TIMEOUT,
  );
});
