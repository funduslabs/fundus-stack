import { createWayOutFetch, type IWayOutTransportInit } from "@fundusstack/server-sdk/http";
import { describe, expect, it } from "vitest";

/** A way out whose gateway answers with `answer`; records what the service sent it. */
function wayOutAnswering(answer: () => Response) {
  const sent: { url: string; init: IWayOutTransportInit }[] = [];
  const send = createWayOutFetch({
    wayOutUrl: "https://gateway:3001",
    token: async () => "service.jwt",
    fetch: async (url, init) => {
      sent.push({ url, init });
      return answer();
    },
  });
  return { send, sent };
}

describe("createWayOutFetch", () => {
  it("sends the call to the gateway with the URL and the JWT, credentials unchanged", async () => {
    const { send, sent } = wayOutAnswering(() => new Response("ok"));
    const answer = await send("https://mcp.customer.example/mcp?page=2", {
      method: "POST",
      headers: { authorization: "Basic secret", "content-type": "application/json" },
      body: "{}",
    });
    expect(answer).toMatchObject({ isOk: true });
    expect(sent).toEqual([
      {
        url: "https://gateway:3001",
        init: {
          method: "POST",
          headers: {
            authorization: "Basic secret",
            "content-type": "application/json",
            "proxy-authorization": "Bearer service.jwt",
            "x-fundus-url": "https://mcp.customer.example/mcp?page=2",
          },
          body: "{}",
          redirect: "manual",
        },
      },
    ]);
  });

  it("asks the gateway to refuse private networks only when the call says so", async () => {
    const { send, sent } = wayOutAnswering(() => new Response("ok"));
    await send("https://keys.example/jwks", { shouldRefusePrivateNetworks: true });
    await send("https://keys.example/jwks");
    expect(sent[0]?.init.headers["x-fundus-private-networks"]).toBe("refuse");
    expect(sent[1]?.init.headers).not.toHaveProperty("x-fundus-private-networks");
  });

  it("names the customer service whose authority the gateway trusts only when the call says so", async () => {
    const { send, sent } = wayOutAnswering(() => new Response("ok"));
    await send("https://invoices.acme.example/.well-known/fundus-manifest", {
      customerService: "x-invoices",
    });
    await send("https://invoices.acme.example/.well-known/fundus-manifest");
    expect(sent[0]?.init.headers["x-fundus-customer-service"]).toBe("x-invoices");
    expect(sent[1]?.init.headers).not.toHaveProperty("x-fundus-customer-service");
  });

  it("streams a body", async () => {
    const { send, sent } = wayOutAnswering(() => new Response("ok"));
    await send("http://10.0.0.5/upload", { method: "PUT", body: new Blob(["data"]).stream() });
    expect(sent[0]?.init).toMatchObject({ method: "PUT", duplex: "half" });
  });

  it("returns the refusal of the gateway as an error", async () => {
    const { send } = wayOutAnswering(() =>
      Response.json(
        { errors: [{ detail: "The address of metadata.internal must not be reached." }] },
        { status: 502, headers: { "x-fundus-way-out-error": "outbound_address_forbidden" } },
      ),
    );
    expect(await send("http://metadata.internal/")).toMatchObject({
      isOk: false,
      error: {
        code: "outbound_address_forbidden",
        detail: "The address of metadata.internal must not be reached.",
      },
    });
  });

  it("returns a failed answer of the target as an answer", async () => {
    const { send } = wayOutAnswering(() => new Response("no", { status: 502 }));
    const answer = await send("https://mcp.customer.example/");
    expect(answer.isOk && answer.value.status).toBe(502);
  });

  it("returns a redirect as it is, or refuses it", async () => {
    const redirect = () =>
      new Response(null, { status: 307, headers: { location: "https://other.example/" } });
    const { send } = wayOutAnswering(redirect);
    const answer = await send("https://mcp.customer.example/");
    expect(answer.isOk && answer.value.headers.get("location")).toBe("https://other.example/");
    expect(await send("https://mcp.customer.example/", { redirect: "error" })).toMatchObject({
      isOk: false,
      error: { code: "upstream_redirect_refused" },
    });
  });

  it("refuses other schemes without asking the gateway", async () => {
    const { send, sent } = wayOutAnswering(() => new Response("ok"));
    for (const url of ["file:///etc/passwd", "gopher://10.0.0.5/", "not a URL"]) {
      expect(await send(url)).toMatchObject({ isOk: false, error: { code: "invalid_request" } });
    }
    expect(sent).toEqual([]);
  });

  it("tells a cancelled call from a gateway that cannot be reached", async () => {
    const failing = createWayOutFetch({
      wayOutUrl: "https://gateway:3001",
      token: async () => "service.jwt",
      fetch: () => Promise.reject(new TypeError("fetch failed")),
    });
    expect(await failing("https://mcp.customer.example/")).toMatchObject({
      isOk: false,
      error: { code: "bad_gateway" },
    });
    expect(await failing("https://mcp.customer.example/", { signal: AbortSignal.abort() })).toMatchObject({
      isOk: false,
      error: { code: "client_closed_request" },
    });
  });
});
