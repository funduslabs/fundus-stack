Feature: The proxy refuses calls to an address a service blocked
  A server outside the installation can keep running after the service that
  registered its origin is done with it, for example a connector that was
  deleted, and URLs saved elsewhere still lead to it. The service therefore
  blocks the origin (`isBlocked` of `address-certificate-authorities`), and
  the proxy refuses every call of this organization to it before it
  connects, whichever authority issued the server's certificate, until the
  service unblocks it. The entry of a product the organization disabled
  counts as blocked.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"

  @replica
  Scenario: A server with a certificate of a public authority keeps running, and its saved address stops working
    Given a server of a customer at a private address over HTTPS that asks for a client certificate of "acme"
    And the platform and its proxy connect over mutual TLS
    And the service "notes" registered the address "{target}" in "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    When the service "notes" blocks that address in "acme"
    And the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
    And the customer's server received 1 request
    When the service "notes" unblocks that address in "acme"
    And the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the customer's server received 2 requests

  @replica
  Scenario: A server with a certificate of a public authority is not called while the product is disabled
    Given a server of a customer at a private address over HTTPS that asks for a client certificate of "acme"
    And the platform and its proxy connect over mutual TLS
    And the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the service "wiki" registered the address "{target}" in "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    Given the product "wiki" is not enabled any more for the organization "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
    And the customer's server received 1 request
    Given the product "wiki" is enabled for the organization "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200

  Scenario: An address with a private authority is blocked for its organization only
    Given a server of a customer at a private address over HTTPS with a certificate of a private authority, for "acme" and "globex"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" blocks that address in "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
    And the customer's server received no request
    Given the product "notes" holds a credential for "globex"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "globex"
    And the service "notes" holds a JWT for "proxy" of "globex"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the customer's server received the client certificate of "globex"

  Scenario: The files of a customer module are not fetched from a blocked address
    Given a server of a customer at a private address over HTTPS with a certificate of a private authority, for "acme" and "globex"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "{target}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the response status is 201
    When the service "notes" blocks that address in "acme"
    And "alice" sends GET "/_modules/x-orders/module.js" to tenant "acme"
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
    And the customer's server received no request

  Scenario: A customer service at a blocked address is not called, by a service or by a person
    Given a customer server that trusts only the client certificates of "acme"
    And the customer server serves a manifest of "x-orders" that declares the permissions ""
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the response status is 201
    And I remember the response value "/data/id" as "orders"
    And "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    And the service "notes" registered the address "{customerServerUrl}" in "acme"
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 200
    When the service "notes" blocks that address in "acme"
    And the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
    When "alice" sends GET "/api/x-orders/records" to tenant "acme"
    Then the response status is 502
    And the response is the error "outbound_address_blocked"
