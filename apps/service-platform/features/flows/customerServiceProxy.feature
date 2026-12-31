@replica
Feature: The proxy reaches the customer services of a tenant over mutual TLS
  A call to `/api/x-<name>/…` goes to the customer service of that slug that
  the tenant of the host registered, and to no other: a slug of another
  tenant, an unknown one, a disabled service and one whose manifest the
  platform never read answer `404`, like a product that does not exist. The proxy presents a client certificate of the
  tenant's own authority, which the platform created with the tenant and
  signs for the proxy alone, trusts only the authority the registration
  names for the server, and sends a JWT whose `aud` is the slug. A server
  that trusts only the authority of one tenant therefore refuses the calls
  of every other tenant. Like every URL a tenant entered (policy § 9.5 (6)),
  the address of a customer service passes the address guard of the way out
  first: the networks of the installation's cluster (`10.213.0.0/16` in
  tests) and blocked networks (`192.0.2.0/24`) answer `502`, checked on the
  address the proxy dials after it resolved the name, and no connection is
  opened. Loopback and cloud metadata addresses are refused already when the
  service is registered (`createCustomerService.feature`); a name that
  resolves to one is refused by the proxy.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And a customer server that trusts only the client certificates of "acme"
    And the customer server serves a manifest of "x-orders" that declares the permissions ""
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the platform and its proxy connect over mutual TLS

  @smoke
  Scenario: A call reaches the customer service of the tenant with its client certificate
    Given "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    When "alice" sends GET "/api/x-orders/v1/orders?limit=5" to tenant "acme"
    Then the response status is 200
    And the response header "via" is "1.1 fundus-proxy"
    And the customer server received "/v1/orders?limit=5" with the client certificate of "acme" and a JWT for "x-orders"

  Scenario: A customer service whose first packet is lost is reached, although its name has further addresses
    Given "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    And the name of the customer's server also has an address that cannot be reached
    And the first packet to the customer's server is lost
    When "alice" sends GET "/api/x-orders/v1/orders" to tenant "acme"
    Then the response status is 200

  Scenario: The way out reaches a customer service with the authority of its registration only when the call names it
    The platform fetches the manifest of a customer service this way. A call
    that names no customer service does not trust it.

    Given the product "notes" is enabled for the organization "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 200
    And the customer server was asked for its manifest with the client certificate of "acme" and no credential
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"

  Scenario: The way out trusts no customer service of another tenant and no URL off its origin
    Given the product "notes" is enabled for the organization "globex"
    And the service "notes" holds a JWT for "proxy" of "globex"
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 404
    And the response is the error "not_found"
    And the response header "x-fundus-way-out-error" is "not_found"
    Given the product "notes" is enabled for the organization "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "https://elsewhere.example/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the customer server received 0 requests

  Scenario: A server that trusts only the authority of acme refuses the calls of globex
    The platform reads the manifest with the client certificate of globex,
    which the server refuses, so the service of globex stays off.

    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    And I remember the response value "/data/id" as "globexOrders"
    When "gary" waits until the manifest of the customer service "{globexOrders}" in "globex" is "unreachable"
    Then the customer server received 0 requests
    When "gary" sends GET "/api/x-orders/v1/orders" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A customer service in a network of the installation answers 502, and the proxy opens no connection
    Each service has a valid manifest from its first address, which stays in
    use when it moves to the address of the table.

    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "alice" registers and calls each of these customer services of tenant "acme":
      | slug      | url                            |
      | x-cluster | https://10.213.0.5/            |
      | x-nat64   | https://[64:ff9b::10.213.0.5]/ |
      | x-blocked | https://192.0.2.1/             |
    Then each answered 502 "bad_gateway", and the proxy refused its address before connecting
    And no client of "acme" reached the customer server on every address

  Scenario: A host name that resolves to an internal address is refused on the address dialled (DNS rebinding)
    The URL names no address, so nothing about it is refused before the
    connection. The proxy checks the addresses the name resolves to when
    it dials, so a name that pointed elsewhere when it was registered or
    checked cannot lead to an internal address.

    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "alice" registers and calls each of these customer services of tenant "acme":
      | slug    | url                              |
      | x-named | https://localhost:{internalPort} |
    Then each answered 502 "bad_gateway", and the proxy refused its address before connecting
    And no client of "acme" reached the customer server on every address

  Scenario: The customer service of another tenant does not exist
    When "gary" sends GET "/api/x-orders/v1/orders" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: Nobody reaches the signing of client certificates through the proxy
    Given the request body is:
      """
      { "tenantId": "{acme.id}", "request": "x" }
      """
    When "alice" sends POST "/_internal/client-certificates" to tenant "acme"
    Then the response status is 404
    When a client with "the certificate of the proxy" sends GET "/_internal/client-certificates" straight to the platform
    Then the response status is 403
    And the response is the error "forbidden"
