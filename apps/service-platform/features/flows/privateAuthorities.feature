Feature: The gateway trusts the certificate authority a service registered for an address
  A customer's server often has a certificate of the customer's own authority.
  A service of the installation registers that authority for the origin of the
  server (`address-certificate-authorities`), and the gateway checks the
  certificate against it, instead of the public authorities, for calls of this
  organization to exactly this scheme, host and port: through the way out and
  for the files of a customer module. Certificate and host name are always
  checked, the client certificate of the organization is presented as before,
  and the address guard applies unchanged.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"
    And a server of a customer at a private address over HTTPS with a certificate of a private authority, for "acme" and "globex"

  Scenario: The server is refused before the registration, reached after it and refused again after the removal
    Given the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request
    Given the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the response value "/path" is "/records"
    And the customer's server received 1 request
    And the customer's server received the client certificate of "acme"
    When the service "notes" removes that authority in "acme"
    And the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received 1 request

  Scenario: The entry of one organization does not count for another
    Given the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "globex"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request
    Given the product "notes" holds a credential for "globex"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "globex"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the customer's server received the client certificate of "globex"

  Scenario Outline: The entry of another port or host does not count
    Given the service "notes" registered the authority "{targetAuthority}" for "<origin>" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request

    Examples:
      | origin                       |
      | https://{targetName}         |
      | https://{targetName}:8444    |
      | https://a.{targetHost}       |

  Scenario: Another authority is refused, and the right one is trusted once it replaces it
    Given the service "notes" registered the authority "{otherCustomerAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request
    When the service "notes" replaces that authority with "{targetAuthority}" in "acme"
    And the service calls GET "{target}/records" through the way out
    Then the response status is 200
    When the service "notes" replaces that authority with "{otherCustomerAuthority}" in "acme"
    And the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the customer's server received 1 request

  Scenario: A certificate of the registered authority for another host name is refused
    Given a server of a customer at a private address over HTTPS with a certificate of a private authority that names another host, for "acme" and "globex"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request

  Scenario: A redirect of a trusted server is the answer and is not followed
    Given the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/redirect" through the way out
    Then the response status is 307
    And the response header "location" is "http://127.0.0.1/elsewhere"
    And the customer's server received 1 request

  Scenario: The address guard refuses a registered origin like any other
    Given the service "notes" registered the authority "{targetAuthority}" for "https://localhost:{targetPort}" in "acme"
    And the service "notes" registered the authority "{targetAuthority}" for "https://10.213.0.5" in "acme"
    And the service "notes" registered the authority "{targetAuthority}" for "https://192.0.2.1" in "acme"
    And the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    Then the way out refuses each of these URLs:
      | https://localhost:{targetPort}/ |
      | https://10.213.0.5/             |
      | https://192.0.2.1/              |
    When the service calls GET "{target}/" through the way out, refusing private networks
    Then the response status is 502
    And the response is the error "outbound_address_forbidden"
    And the customer's server received no request

  @replica
  Scenario: A registered origin whose name resolves to a blocked address is refused
    Given the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    Given a gateway whose way out blocks private networks
    Then the way out refuses each of these URLs:
      | {target}/ |
    And the customer's server received 1 request

  Scenario: The entry of a product counts only while the organization has it enabled
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the service "wiki" registered the authority "{targetAuthority}" for "{target}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    Given the product "wiki" is not enabled any more for the organization "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"
    Given the product "wiki" is enabled for the organization "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the customer's server received 2 requests

  Scenario: The files of a customer module come from a server with the registered authority
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "{target}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the response status is 201
    When "alice" sends GET "/_modules/x-orders/module.js" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request
    Given the service "notes" registered the authority "{targetAuthority}" for "{target}" in "acme"
    When "alice" sends GET "/_modules/x-orders/module.js" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/javascript"
    And the customer's server received the client certificate of "acme"
    When the service "notes" removes that authority in "acme"
    And "alice" sends GET "/_modules/x-orders/module.js" to tenant "acme"
    Then the response status is 502
    And the customer's server received 1 request

  Scenario: A customer service keeps the authority of its own registration
    Given a customer server that trusts only the client certificates of "acme"
    And the customer server serves a manifest of "x-orders" that declares the permissions ""
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the response status is 201
    And the service "notes" registered the authority "{otherCustomerAuthority}" for "{customerServerUrl}" in "acme"
    And the service "notes" holds a JWT for "gateway" of "acme"
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out for the customer service "x-orders"
    Then the response status is 200
    When the service calls GET "{customerServerUrl}/.well-known/fundus-manifest" through the way out
    Then the response status is 502
    And the response is the error "bad_gateway"

  @replica
  Scenario: Only the gateway asks the platform which authority is registered
    Given the platform and its gateway connect over mutual TLS
    And the request body is:
      """
      { "tenantId": "{acme.id}", "origin": "{target}" }
      """
    When "alice" sends POST "/_internal/address-certificate-authorities" to tenant "acme"
    Then the response status is 404
    When a client with "no certificate" sends GET "/_internal/address-certificate-authorities" straight to the platform
    Then the response status is 403
    When a client with "the certificate of the gateway" sends GET "/_internal/address-certificate-authorities" straight to the platform
    Then the response status is 403
    And the response is the error "forbidden"
