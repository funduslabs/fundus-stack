import { X509Certificate } from "node:crypto";
import { request as httpsRequest, type Agent } from "node:https";
import { inspect } from "node:util";
import { ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createCertificateAuthority,
  createCertificateRequest,
  createClientAgent,
  createRenewingCertificate,
  loadTlsIdentity,
  signCertificateRequest,
  type ICertificateAuthority,
  type IClientCertificate,
} from "@fundusstack/server-sdk/mtls";
import { DAY_MS, startServer, valueOf, writeTlsFiles } from "./support.ts";

/** One hour in milliseconds. */
const HOUR_MS = 3_600_000;

const closers: Array<() => void> = [];

afterEach(() => {
  for (const close of closers.splice(0)) close();
});

/** Sends a GET with the agent and resolves with the status and body. */
function get(url: string, agent: Agent): Promise<{ readonly status: number; readonly body: string }> {
  return new Promise((resolve, reject) => {
    const outgoing = httpsRequest(url, { agent });
    outgoing.once("error", reject);
    outgoing.once("response", (response) => {
      let body = "";
      response.on("data", (chunk: Buffer) => (body += chunk.toString()));
      response.once("end", () => resolve({ status: response.statusCode ?? 0, body }));
    });
    outgoing.end();
  });
}

/** An authority of a tenant, valid for a year. */
function tenantAuthority(name: string): Promise<ICertificateAuthority> {
  return createCertificateAuthority({ commonName: `Tenant ${name}`, validForMs: 365 * DAY_MS });
}

/** What the platform does for the gateway: signs a request with the tenant's authority, under a name it chooses. */
function signerFor(authority: ICertificateAuthority, commonName: () => string, now: () => number) {
  return async (request: string): Promise<IResult<string, IError>> => {
    const signed = await signCertificateRequest({
      authority,
      request,
      commonName: commonName(),
      usages: ["client"],
      validForMs: HOUR_MS,
      now: new Date(now()),
    });
    return signed.isOk ? ok(signed.value.certificate) : signed;
  };
}

/** A server for `localhost` that trusts only the authority of one tenant and answers the client's common name. */
async function serverOfTenant(
  tenant: ICertificateAuthority,
): Promise<{ readonly url: string; readonly serverAuthority: string }> {
  const serverAuthority = await createCertificateAuthority({
    commonName: "Customer server",
    validForMs: DAY_MS,
  });
  const files = await writeTlsFiles({
    authority: serverAuthority,
    trusted: tenant,
    commonName: "server",
    usages: ["server"],
  });
  const { server, url } = await startServer(valueOf(loadTlsIdentity({ files })));
  closers.push(() => server.close());
  return { url, serverAuthority: serverAuthority.certificate };
}

describe("certificate requests", () => {
  it("signs a request under the name the authority chooses, and refuses what is not a signed request", async () => {
    const authority = await tenantAuthority("A");
    const { request, privateKey } = await createCertificateRequest("chosen-by-requester");
    expect(request).toContain("BEGIN CERTIFICATE REQUEST");
    expect(inspect(privateKey)).not.toContain("PRIVATE KEY");
    const signed = valueOf(
      await signCertificateRequest({
        authority,
        request,
        commonName: "tenant-a",
        usages: ["client"],
        validForMs: HOUR_MS,
      }),
    );
    const certificate = new X509Certificate(signed.certificate);
    expect(certificate.subject).toBe("CN=tenant-a");
    expect(certificate.checkIssued(new X509Certificate(authority.certificate))).toBe(true);
    const tampered = tamperedRequest(request);
    for (const bad of ["not a request", tampered]) {
      const refused = await signCertificateRequest({
        authority,
        request: bad,
        commonName: "x",
        usages: ["client"],
        validForMs: HOUR_MS,
      });
      expect(refused.isOk).toBe(false);
    }
  });
});

describe("client certificates of tenants", () => {
  it("lets a server that trusts only tenant A refuse a connection made for tenant B", async () => {
    const tenantA = await tenantAuthority("A");
    const tenantB = await tenantAuthority("B");
    const { url, serverAuthority } = await serverOfTenant(tenantA);
    const forA = valueOf(
      await createRenewingCertificate({
        commonName: "a",
        requestCertificate: signerFor(tenantA, () => "tenant-a", Date.now),
      }).current(),
    );
    const forB = valueOf(
      await createRenewingCertificate({
        commonName: "b",
        requestCertificate: signerFor(tenantB, () => "tenant-b", Date.now),
      }).current(),
    );
    const agentA = createClientAgent({ certificate: forA, authorities: [serverAuthority] }) ?? fail();
    const agentB = createClientAgent({ certificate: forB, authorities: [serverAuthority] }) ?? fail();
    closers.push(
      () => agentA.destroy(),
      () => agentB.destroy(),
    );
    expect(JSON.stringify(forA)).not.toContain("PRIVATE KEY");
    expect(await get(url, agentA)).toEqual({ status: 200, body: "tenant-a" });
    await expect(get(url, agentB)).rejects.toThrow(/alert|certificate|socket hang up|ECONNRESET/u);
  });

  it("renews the certificate during running traffic without losing a request", async () => {
    const tenantA = await tenantAuthority("A");
    const { url, serverAuthority } = await serverOfTenant(tenantA);
    // From request 15 on, the client sees a time past two thirds of the first
    // certificate's life, until the second exists; the authority signs at the real time.
    const clock = { hasJumped: false };
    let issued = 0;
    const renewing = createRenewingCertificate({
      commonName: "a",
      requestCertificate: signerFor(
        tenantA,
        () => `tenant-a-${(issued += 1)}`,
        () => Date.now(),
      ),
      now: () => (clock.hasJumped && issued < 2 ? Date.now() + 40 * 60_000 : Date.now()),
    });
    const agents = new Map<number, Agent>();
    const agentOf = (certificate: IClientCertificate): Agent => {
      const known = agents.get(certificate.version);
      if (known !== undefined) return known;
      const agent = createClientAgent({ certificate, authorities: [serverAuthority] }) ?? fail();
      agents.set(certificate.version, agent);
      closers.push(() => agent.destroy());
      return agent;
    };
    // The renewal starts at the 15th request and runs while the first 25 go
    // out; every request from the 25th on starts only once the renewed
    // certificate is the current one, however long its key takes.
    const renewal = (async () => {
      await new Promise((resolve) => setTimeout(resolve, 15 * 5));
      clock.hasJumped = true;
      await vi.waitFor(async () => expect(valueOf(await renewing.current()).version).toBe(2), {
        timeout: 30_000,
        interval: 5,
      });
    })();
    const traffic = Array.from({ length: 40 }, async (_value, index) => {
      if (index >= 25) await renewal;
      await new Promise((resolve) => setTimeout(resolve, index * 5));
      return get(url, agentOf(valueOf(await renewing.current())));
    });
    const answers = await Promise.all(traffic);
    expect(answers.every((answer) => answer.status === 200)).toBe(true);
    expect(answers.slice(25).every((answer) => answer.body === "tenant-a-2")).toBe(true);
    expect(new Set(answers.map((answer) => answer.body))).toEqual(new Set(["tenant-a-1", "tenant-a-2"]));
    expect(issued).toBe(2);
  }, 60_000);
});

/** Fails the test where a value must exist. */
function fail(): never {
  throw new Error("Expected a value.");
}

/** The request with one byte of what it signs changed, so that its signature no longer fits. */
function tamperedRequest(request: string): string {
  const der = Buffer.from(request.replace(/-----[^-]+-----|\s/gu, ""), "base64");
  der[24] = (der[24] ?? 0) ^ 0x01;
  return `-----BEGIN CERTIFICATE REQUEST-----\n${der.toString("base64")}\n-----END CERTIFICATE REQUEST-----\n`;
}
