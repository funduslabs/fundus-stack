import { describeOperation, handleReadiness } from "@funduslabs/server";
import { defineHandler } from "nitro";
import { readApplicationContext } from "../../readApplicationContext.ts";

/** `GET /health/ready`: `pass` when `service-platform` answers its readiness check. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getReadiness" })],
  handler: (event) => handleReadiness(readApplicationContext(event)),
});
