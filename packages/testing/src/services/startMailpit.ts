import { GenericContainer, Wait } from "testcontainers";
import type { MailpitEndpoint } from "../interfaces/MailpitEndpoint.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { containerImages } from "../constants/containerImages.ts";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";

/** SMTP port inside the container. */
const SMTP_PORT = 1025;

/** HTTP API port inside the container. */
const HTTP_PORT = 8025;

/**
 * Starts Mailpit: the service sends mail to its SMTP port, the steps read
 * it from its HTTP API.
 */
export async function startMailpit(
  input: ContainerImageInput = {},
): Promise<StartedContainer<MailpitEndpoint>> {
  const container = await new GenericContainer(input.image ?? containerImages.mailpit)
    .withExposedPorts(SMTP_PORT, HTTP_PORT)
    .withWaitStrategy(Wait.forHttp("/readyz", HTTP_PORT))
    .start();
  const host = container.getHost();
  return {
    container,
    endpoint: {
      smtpHost: host,
      smtpPort: container.getMappedPort(SMTP_PORT),
      apiUrl: `http://${host}:${container.getMappedPort(HTTP_PORT)}`,
    },
  };
}
