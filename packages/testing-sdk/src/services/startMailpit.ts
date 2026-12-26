import { GenericContainer, Wait } from "testcontainers";
import type { IMailpitEndpoint } from "../interfaces/IMailpitEndpoint.ts";
import type { IStartedContainer } from "../interfaces/IStartedContainer.ts";
import { CONTAINER_IMAGES } from "../constants/CONTAINER_IMAGES.ts";
import type { IStartMailpitArgs } from "../interfaces/IStartMailpitArgs.ts";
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
 * it from its HTTP API. With `shouldRefuseRecipients` it answers every
 * recipient with `550`.
 *
 * @param input - The image, network and network name, and whether to refuse every recipient.
 * @returns The started container with its SMTP address and API URL.
 */
export async function startMailpit(
  input: IStartMailpitArgs = {},
): Promise<IStartedContainer<IMailpitEndpoint>> {
  const name = input.name ?? NETWORK_NAME;
  const container = await onNetwork(
    new GenericContainer(input.image ?? CONTAINER_IMAGES.mailpit),
    input.network,
    name,
  )
    .withEnvironment(input.shouldRefuseRecipients === true ? { MP_ENABLE_CHAOS: "true" } : {})
    .withExposedPorts(SMTP_PORT, HTTP_PORT)
    .withWaitStrategy(Wait.forHttp("/readyz", HTTP_PORT))
    .start();
  const host = container.getHost();
  const apiUrl = `http://${host}:${container.getMappedPort(HTTP_PORT)}`;
  if (input.shouldRefuseRecipients === true) {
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
