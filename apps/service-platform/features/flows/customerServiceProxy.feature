@replica
Feature: The gateway reaches the customer services of a tenant over mutual TLS
  A call to `/api/x-<name>/…` goes to the customer service of that slug that
  the tenant of the host registered, and to no other: a slug of another
  tenant, an unknown one and a disabled service answer `404`, like a product
  that does not exist. The gateway presents a client certificate of the
  tenant's own authority, which the platform created with the tenant and
  signs for the gateway alone, trusts only the authority the registration
  names for the server, and sends a JWT whose `aud` is the slug. A server
  that trusts only the authority of one tenant therefore refuses the calls
  of every other tenant. Like every URL a tenant entered (policy § 9.5 (6)),
  the address of a customer service passes the address guard of the way out
  first: loopback, cloud metadata addresses, the networks of the
  installation's cluster (`10.213.0.0/16` in tests) and blocked networks
  (`192.0.2.0/24`) answer `502`, checked on the address the gateway dials
  after it resolved the name, and no connection is opened.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And a customer server that trusts only the client certificates of "acme"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the platform and its gateway connect over mutual TLS

  Scenario: A call reaches the customer service of the tenant with its client certificate
    When "alice" sends GET "/api/x-orders/v1/orders?limit=5" to tenant "acme"
    Then the response status is 200
    And the response header "via" is "1.1 fundus-gateway"
    And the customer server received "/v1/orders?limit=5" with the client certificate of "acme" and a JWT for "x-orders"

  Scenario: A server that trusts only the authority of acme refuses the calls of globex
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    When "gary" sends GET "/api/x-orders/v1/orders" to tenant "globex"
    Then the response status is 502
    And the response is the error "bad_gateway"

  Scenario: A customer service at an internal address answers 502, and the gateway opens no connection
    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "alice" registers and calls each of these customer services of tenant "acme":
      | slug       | url                                       |
      | x-loopback | https://127.0.0.1:{internalPort}          |
      | x-ipv6     | https://[::1]:{internalPort}              |
      | x-mapped   | https://[::ffff:127.0.0.1]:{internalPort} |
      | x-decimal  | https://2130706433:{internalPort}         |
      | x-zeros    | https://0.0.0.0:{internalPort}            |
      | x-metadata | https://169.254.169.254/                  |
      | x-alibaba  | https://100.100.100.200/                  |
      | x-cluster  | https://10.213.0.5/                       |
      | x-nat64    | https://[64:ff9b::10.213.0.5]/            |
      | x-blocked  | https://192.0.2.1/                        |
    Then each answered 502 "bad_gateway", and the gateway refused its address before connecting
    And the customer server on every address received no connection

  Scenario: A host name that resolves to an internal address is refused on the address dialled (DNS rebinding)
    The URL names no address, so nothing about it is refused before the
    connection. The gateway checks the addresses the name resolves to when
    it dials, so a name that pointed elsewhere when it was registered or
    checked cannot lead to an internal address.

    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "alice" registers and calls each of these customer services of tenant "acme":
      | slug    | url                              |
      | x-named | https://localhost:{internalPort} |
    Then each answered 502 "bad_gateway", and the gateway refused its address before connecting
    And the customer server on every address received no connection

  Scenario: The customer service of another tenant does not exist
    When "gary" sends GET "/api/x-orders/v1/orders" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: Nobody reaches the signing of client certificates through the gateway
    Given the request body is:
      """
      { "tenantId": "{acme.id}", "request": "x" }
      """
    When "alice" sends POST "/_internal/client-certificates" to tenant "acme"
    Then the response status is 404
    When a client with "the certificate of the gateway" sends GET "/_internal/client-certificates" straight to the platform
    Then the response status is 403
    And the response is the error "forbidden"
