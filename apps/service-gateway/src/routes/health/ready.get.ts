import { describeOperation, handleReadiness } from "@fundusstack/server-sdk/http";
import { defineHandler } from "nitro";
import { useServerApplication } from "../../clients/useServerApplication.ts";

/** `GET /health/ready`: `pass` when `service-platform` answers its readiness check. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getReadiness" })],
  handler: () => handleReadiness(useServerApplication()),
});
