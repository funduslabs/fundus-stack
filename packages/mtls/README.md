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
| `createMtlsAgent`            | `node:https` agents that present the certificate and trust only the authority; a new agent after a renewal      |
| `createMtlsFetch`            | A `fetch` over mutual TLS (undici) that refuses every `http:` URL                                               |
| Types                        | `ICertificateAuthority`, `IIssuedCertificate`, `IPrivateKey`, `ITlsFiles`, `ITlsIdentity`, `IMtlsAgent`, …      |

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
await internal?.fetch("https://platform:3000/health/ready");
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

`@peculiar/x509` builds the certificates; the package loads the Reflect
polyfill it needs (`reflect-metadata`) itself.

## Tests

`pnpm test` runs the tests in `test/`: a server that trusts only one authority
refuses the client of another and a client without a certificate, a client
refuses a server of another authority, and certificates of server and client
rotate during running traffic without a lost request.
