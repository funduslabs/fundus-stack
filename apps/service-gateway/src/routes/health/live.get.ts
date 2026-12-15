import { describeOperation, handleLiveness } from "@fundusstack/server";
import { defineHandler } from "nitro";

/** `GET /health/live`: liveness of the process; it checks no dependency. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getLiveness" })],
  handler: () => handleLiveness(),
});
