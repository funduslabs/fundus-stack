# @fundusstack/mtls

Mutual TLS for Fundus services: certificate authorities and the certificates
they issue, the options of a server that requires a client certificate, and
clients that present one. Certificates and keys come from files that are read
again when they change, so a renewed certificate is used without a restart.
Private keys are never reachable from an object of this package: logging or
serialising one shows no key.

| Export                       | Purpose                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `createCertificateAuthority` | A new authority: ECDSA P-256 key and a self-signed certificate that signs end-entity certificates only          |
| `issueCertificate`           | A certificate of an authority with a new key, for a TLS client, server or both, with DNS names, IPs and URIs    |
| `revealPrivateKey`           | The PKCS #8 PEM of a key, to store it encrypted or to write it to a file; never log it                          |
| `readPrivateKey`             | A key from PEM, e.g. the stored key of an authority                                                             |
| `tlsFilesSchema`             | zod schema of the TLS files in `fundus.config.yaml`: `certificateFile`, `privateKeyFile`, `authorityFile`, …    |
| `loadTlsIdentity`            | Reads the files, checks that key and certificate belong together, and reads them again after a change           |
| `createMtlsServerOptions`    | Options of a Node.js HTTPS server that asks for a client certificate of the authority and follows renewed files |
| `isAuthorizedPeer`           | Whether the socket of a request presented a client certificate of a trusted authority                           |
| `peerCommonNameOf`           | The common name of an authorized peer's client certificate, e.g. `service-gateway`                              |
| `createMtlsAgent`            | `node:https` agents that present the certificate and trust only the authority; a new agent after a renewal      |
| `createMtlsFetch`            | A `fetch` over mutual TLS (undici) that refuses every `http:` URL; a body may be a stream (`duplex: "half"`)    |
| `createCertificateRequest`   | A new ECDSA P-256 key and a signed PKCS #10 request for it; the key stays with its maker                        |
| `signCertificateRequest`     | Signs a request with an authority, under the subject, names and usages the authority chooses                    |
| `createRenewingCertificate`  | A client certificate whose key never leaves the process, renewed by request after two thirds of its life        |
| `createClientAgent`          | A `node:https` agent with such a certificate that trusts the given authorities, or the public ones              |
| Types                        | `ICertificateAuthority`, `IIssuedCertificate`, `IPrivateKey`, `ITlsFiles`, `ITlsIdentity`, `IMtlsAgent`, …      |

The agents and `createMtlsFetch` close a kept-alive connection after
`IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused, before a server closes it.
`createMtlsFetch` also sends a request once more on a new connection when its
connection breaks before the answer (`ECONNRESET`, closed by the server), if
the request can be replayed: an idempotent method (`GET`, `HEAD`, `OPTIONS`,
`PUT`, `DELETE`) or an `Idempotency-Key`, and a body that is not a stream.

## Files

```yaml
platform:
  http:
    tls: # tlsFilesSchema
      certificateFile: /etc/fundus-tls/tls.crt # the service's certificate
      privateKeyFile: /etc/fundus-tls/tls.key # its key
      authorityFile: /etc/fundus-tls/ca.crt # the authority of its peers
      reloadInterval: 1m # how often the files are checked for a change
```

The three files are those of a Kubernetes Secret that cert-manager writes
(`tls.crt`, `tls.key`, `ca.crt`). Mount the Secret as a folder, not with
`subPath`, so that a renewal reaches the running container. A change that
cannot be read, such as a certificate written before its key, is reported to
`onReloadFailure`, and the identity keeps its files until the next check.

```ts
const identity = loadTlsIdentity({ files: config.http.tls, onReloadFailure: (error) => logger.warn(…) });
if (!identity.isOk) return identity; // invalid_config: the service must not start without TLS

// Server: every connection that names the server (SNI) gets the current files.
const options = createMtlsServerOptions({ identity: identity.value });
https.createServer(options, handler);

// Client: new connections use a renewed certificate, running requests finish on the old one.
const agent = createMtlsAgent(identity.value);
https.request(url, { agent: agent?.current(), servername: url.hostname });
const internal = createMtlsFetch(identity.value);
await internal?.fetch("https://platform:3000/api/platform/v1/health/ready");
```

- **No fallback to plain HTTP.** A client of this package refuses an `http:`
  URL, and a server with these options serves only TLS.
- **Peers.** The server trusts only the authority of `authorityFile`; the
  client accepts a server only with a certificate of that authority for the
  host name it asked for. With `shouldRejectInHandshake: false` the handshake
  completes without a certificate, and the service refuses every request
  whose peer `isAuthorizedPeer` does not accept, except what it chooses to
  serve without one, such as a health check of the kubelet.
- **Rotation.** Keep the authority and renew the certificates with an
  overlap (cert-manager's `renewBefore`): the old certificate stays valid
  while every service picks up the new one.
- **Algorithms.** ECDSA P-256 with SHA-256 for every key and signature; TLS 1.2
  or later. A certificate is valid from five minutes before its issue, for a
  peer whose clock is behind.

## Authorities and certificates

```ts
const authority = await createCertificateAuthority({
  commonName: "Fundus internal authority",
  validForMs: TEN_YEARS,
});
const issued = await issueCertificate({
  authority,
  commonName: "service-platform",
  usages: ["server", "client"],
  dnsNames: ["platform"],
  validForMs: NINETY_DAYS,
});
const stored = encryptSecret({
  keyRing,
  plaintext: revealPrivateKey(authority.privateKey).value,
  associatedData,
});
```

`@peculiar/x509` builds the certificates. The package loads it, and the Reflect polyfill it needs (`reflect-metadata`),
with a dynamic import when a certificate is built: a bundler may otherwise run the polyfill, a CommonJS module, after
x509.

## Certificates whose key stays where it is used

```ts
// At the gateway: one renewing certificate per tenant, signed by the tenant's authority in service-platform.
const certificate = createRenewingCertificate({
  commonName: `tenant ${tenantId}`,
  requestCertificate: (request) => askThePlatformToSign(tenantId, request), // IResult of the PEM
  onRenewalFailure: (error) => logger.warn("client certificate not renewed", { code: error.code }),
});
const current = await certificate.current(); // at once while valid; renewal runs in the background
const agent = createClientAgent({ certificate: current.value, authorities: [uploadedAuthority] });

// At the authority: the subject and usages are the authority's choice, never the request's.
const signed = await signCertificateRequest({
  authority,
  request,
  commonName,
  usages: ["client"],
  validForMs,
});
```

A renewal creates a new key. Until it is signed, the old certificate is used, so no request waits; only without a
valid certificate does a request wait for the authority. Keep one agent per peer and certificate `version`, so that a
connection never carries the certificate of another tenant.

## Tests

`pnpm test` runs the tests in `test/`: a server that trusts only one authority
refuses the client of another and a client without a certificate, a client
refuses a server of another authority, and certificates of server and client
rotate during running traffic without a lost request. With certificate requests: a server that trusts only tenant A
refuses the client certificate of tenant B, and a client certificate renews during running traffic without a lost
request.
