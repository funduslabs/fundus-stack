Feature: Services call URLs that tenants entered through the way out of the proxy
  A service of the installation connects to no URL a tenant entered: it sends
  the call to the way out of `service-proxy`, on a port of its own, with its
  JWT for `audience=proxy` (policy § 9.5 (6)). The proxy refuses loopback,
  cloud metadata addresses, the networks of the installation's cluster
  (`10.213.0.0/16` in tests) and blocked networks (`192.0.2.0/24`), on the
  address it connects to; other private addresses are reached. Credentials go
  through unchanged, no redirect is followed, and the access log names the
  host, never the path.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"

  @smoke
  Scenario: A private address is reached, and the credentials arrive unchanged
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    And the request header "authorization" is "Bearer token-of-the-customer"
    And the request header "traceparent" is "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
    And the request body is:
      """
      { "question": "ready?" }
      """
    When the service calls POST "{target}/documents?page=2" through the way out
    Then the response status is 200
    And the response value "/method" is "POST"
    And the response value "/path" is "/documents?page=2"
    And the response value "/headers/authorization" is "Bearer token-of-the-customer"
    And the customer's server received no header "proxy-authorization"
    And the customer's server received no header "x-fundus-url"
    And the customer's server received no header "traceparent"

  Scenario: Loopback, metadata, cluster and blocked addresses are never reached
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    Then the way out refuses each of these URLs:
      | http://127.0.0.1:{targetPort}/             |
      | http://localhost:{targetPort}/             |
      | http://2130706433:{targetPort}/            |
      | http://0.0.0.0:{targetPort}/               |
      | http://[::1]:{targetPort}/                 |
      | http://[::ffff:127.0.0.1]:{targetPort}/    |
      | http://169.254.169.254/latest/meta-data/   |
      | http://[fd00:ec2::254]/latest/meta-data/   |
      | http://100.100.100.200/latest/meta-data/   |
      | http://10.213.0.5/                         |
      | http://[64:ff9b::10.213.0.5]/              |
      | http://192.0.2.1/                          |
    And the customer's server received no request

  Scenario: A call that refuses private networks reaches no private address and presents no certificate
    The platform asks for this for the `jwks_uri` of an open client
    registration, which someone without an account entered.

    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    When the service calls GET "{target}/" through the way out, refusing private networks
    Then the response status is 502
    And the response is the error "outbound_address_forbidden"
    And the response header "x-fundus-way-out-error" is "outbound_address_forbidden"
    And the customer's server received no request

  Scenario: Another value of the header changes nothing and does not reach the target
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    And the request header "x-fundus-private-networks" is "allow"
    When the service calls GET "{target}/" through the way out
    Then the response status is 200
    And the customer's server received no header "x-fundus-private-networks"

  Scenario: A redirect is the answer and is not followed
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    When the service calls GET "{target}/redirect" through the way out
    Then the response status is 307
    And the response header "location" is "http://127.0.0.1/elsewhere"
    And the customer's server received 1 request

  Scenario: A server whose first packet is lost is reached, although its name has further addresses
    The system sends the packet again after a second. The way out must not
    have given the address up by then for the next one.

    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    And the name of the customer's server also has an address that cannot be reached
    And the first packet to the customer's server is lost
    When the service calls GET "{target}/documents" through the way out
    Then the response status is 200
    And the customer's server received 1 request

  Scenario: Request and answer stream in both directions
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    Then a body streamed to "{target}/echo-stream" through the way out comes back chunk by chunk

  Scenario: The access log names the host and neither path nor query
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    When the service calls GET "{target}/documents/{scenario}?key={scenario}" through the way out
    Then the response status is 200
    And the access log of the way out names the host "{targetHost}" and never "documents/{scenario}"

  Scenario: Only a service with a JWT for the proxy uses the way out
    Given a server of a customer at a private address
    When the service calls GET "{target}/" through the way out
    Then the response status is 401
    And the response is the error "unauthenticated"
    Given the service "notes" holds a JWT for "platform" of "acme"
    When the service calls GET "{target}/" through the way out
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the customer's server received no request

  Scenario: Nobody outside reaches the way out
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    When a client outside sends the requests of the way out for "{target}/" to the public port
    Then the customer's server received no request
    Given the request header "x-fundus-lookup" is "way-out"
    And the request header "x-fundus-admission" is "1"
    And the request header "authorization" is "Bearer {wayOutToken}"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @replica
  Scenario: A private address configured as blocked is refused
    Given the service "notes" holds a JWT for "proxy" of "acme"
    And a server of a customer at a private address
    And a proxy whose way out blocks private networks
    Then the way out refuses each of these URLs:
      | {target}/ |
    And the customer's server received no request

  @replica
  Scenario: A server that asks for a client certificate gets the one of the tenant
    Given a server of a customer at a private address over HTTPS that asks for a client certificate of "acme"
    And the platform and its proxy connect over mutual TLS
    And the service "notes" holds a JWT for "proxy" of "acme"
    When the service calls GET "{target}/records" through the way out
    Then the response status is 200
    And the customer's server received the client certificate of "acme"
    Given the name of the customer's server also has an address that cannot be reached
    And the first packet to the customer's server is lost
    When the service calls GET "{target}/documents" through the way out
    Then the response status is 200
