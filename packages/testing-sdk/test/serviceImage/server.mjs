import { readFileSync } from "node:fs";
import { createServer } from "node:http";

if (process.env.FAIL !== undefined) {
  console.log(JSON.stringify({ msg: "Invalid configuration" }));
  process.exit(3);
}
createServer((request, response) => {
  response.end(
    request.url === "/health/live" ? "live" : readFileSync(process.env.SERVED_FILE ?? "/dev/null", "utf8"),
  );
}).listen(Number(process.env.PORT), () => console.log(JSON.stringify({ msg: "listening" })));
