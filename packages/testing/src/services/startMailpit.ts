import { GenericContainer, Wait } from "testcontainers";
import type { MailpitEndpoint } from "../interfaces/MailpitEndpoint.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { containerImages } from "../constants/containerImages.ts";
import type { IMailpitArgs } from "../interfaces/IMailpitArgs.ts";
import { onNetwork } from "./onNetwork.ts";

/** SMTP port inside the container. */
const SMTP_PORT = 1025;

/** HTTP API port inside the container. */
const HTTP_PORT = 8025;

/** Name of Mailpit on the run's network, unless the input names it. */
const NETWORK_NAME = "mailpit";

/** Mailpit's chaos triggers that refuse every recipient. */
const REFUSE_RECIPIENTS = { Recipient: { ErrorCode: 550, Probability: 100 } } as const;

/**
 * Starts Mailpit: the service sends mail to its SMTP port, the steps read
 * it from its HTTP API. With `refusesRecipients` it answers every
 * recipient with `550`.
 */
export async function startMailpit(input: IMailpitArgs = {}): Promise<StartedContainer<MailpitEndpoint>> {
  const name = input.name ?? NETWORK_NAME;
  const container = await onNetwork(
    new GenericContainer(input.image ?? containerImages.mailpit),
    input.network,
    name,
  )
    .withEnvironment(input.refusesRecipients === true ? { MP_ENABLE_CHAOS: "true" } : {})
    .withExposedPorts(SMTP_PORT, HTTP_PORT)
    .withWaitStrategy(Wait.forHttp("/readyz", HTTP_PORT))
    .start();
  const host = container.getHost();
  const apiUrl = `http://${host}:${container.getMappedPort(HTTP_PORT)}`;
  if (input.refusesRecipients === true) {
    const answer = await fetch(`${apiUrl}/api/v1/chaos`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(REFUSE_RECIPIENTS),
    });
    if (!answer.ok) {
      await container.stop();
      throw new Error(`Mailpit refused its chaos triggers: ${answer.status}`);
    }
  }
  return {
    container,
    endpoint: {
      smtpHost: host,
      smtpPort: container.getMappedPort(SMTP_PORT),
      apiUrl,
      ...(input.network === undefined ? {} : { network: { smtpHost: name, smtpPort: SMTP_PORT } }),
    },
  };
}
