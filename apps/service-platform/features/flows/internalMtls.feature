@replica
Feature: The gateway and the platform connect over mutual TLS
  With `platform.http.tls` the platform serves only HTTPS and answers no
  request without a client certificate of the internal authority, except
  its health checks, which the kubelet probes without one. With
  `gateway.tls` the gateway reaches the platform with its certificate of
  that authority, accepts only a server certificate of it and refuses every
  plain `http:` address: there is no fallback to plain HTTP. The
  certificates of the scenario come from `@fundusstack/server-sdk/mtls`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the platform and its gateway connect over mutual TLS

  @smoke
  Scenario: A request through the gateway reaches the platform over mutual TLS
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response header "via" is "1.1 fundus-gateway"

  Scenario: The gateway forwards no call to a product over plain HTTP
    Given "alice" gave the permission "notes.use" to "alice" in "acme"
    When "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"

  Scenario: The platform answers only clients with a certificate of the internal authority
    When a client with "no certificate" sends GET "/api/platform/v1/version" straight to the platform
    Then the response status is 403
    And the response is the error "forbidden"
    When a client with "a certificate of another authority" sends GET "/api/platform/v1/version" straight to the platform
    Then the response status is 403
    And the response is the error "forbidden"
    When a client with "the certificate of the gateway" sends GET "/api/platform/v1/version" straight to the platform
    Then the response status is 200
    When a client with "no certificate" sends GET "/api/platform/v1/health/live" straight to the platform
    Then the response status is 200
    When a client sends GET "/api/platform/v1/health/ready" over plain HTTP straight to the platform
    Then the platform gives no answer over plain HTTP
