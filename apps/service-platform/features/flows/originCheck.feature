Feature: Writes with a session cookie come from the requested host
  Every request with a method other than `GET`, `HEAD` and `OPTIONS` that
  carries a session cookie is refused with `403` `forbidden`, before it is
  authenticated, unless its `Origin` header is the origin of the requested
  host: HTTPS, or plain HTTP on a loopback name. A request without a session
  cookie is not affected. The test client sends the right `Origin` with its
  cookies unless a scenario says otherwise, as a browser does.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "acme"

  Scenario Outline: A platform write of another origin is refused and changes nothing
    Given the request header "Origin" is "<origin>"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Platform" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Platform" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201

    Examples:
      | origin                 |
      | https://evil.example   |
      | https://{globex.host}  |
      | http://{acme.host}     |
      | null                   |

  Scenario: A platform write without an Origin header is refused
    Given the request has no Origin header
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Platform" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  Scenario Outline: A product call of another origin does not reach the product
    Given the request header "Origin" is "<origin>"
    When "alice" sends POST "/api/notes/refused{scenario}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the stub product received no request for "/notes/refused{scenario}"

    Examples:
      | origin                 |
      | https://evil.example   |
      | https://{globex.host}  |
      | null                   |

  Scenario: A product call without an Origin header does not reach the product
    Given the request has no Origin header
    When "alice" sends DELETE "/api/notes/unnamed{scenario}" to tenant "acme"
    Then the response status is 403
    And the stub product received no request for "/notes/unnamed{scenario}"

  @smoke
  Scenario: The right origin passes, for the platform and for a product
    Given the request header "Origin" is "https://{acme.host}"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Platform" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    Given the request header "Origin" is "https://{acme.host}"
    When "alice" sends PUT "/api/notes/pages/1" to tenant "acme"
    Then the response status is 200
    And the stub product received PUT "/notes/pages/1" with a valid platform JWT

  Scenario: Reads need no Origin header
    Given the request header "Origin" is "https://evil.example"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    Given the request has no Origin header
    When "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 200

  Scenario: A bearer token writes without an Origin header
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_teams,notes.use"
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Robots" } } }
      """
    When "robot" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    When "robotNotes" sends POST "/api/notes/sync" to tenant "acme"
    Then the response status is 200

  Scenario: An operator write of another origin is refused
    Given "olga" is signed in as an operator
    And the request header "Origin" is "https://{acme.host}"
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 403
    And the response is the error "forbidden"

  Scenario: The cookie is checked before it is authenticated, a bearer token beside it included
    Given the request header "Cookie" is "__Host-fundus_session=unknown"
    And the request header "Authorization" is "Bearer unknown"
    And the request has no Origin header
    When I send POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createTeam:404
  Scenario Outline: The origin of the requested host is HTTPS, or HTTP on loopback
    Given the request header "Host" is "<host>"
    And the request header "Origin" is "<origin>"
    And the request header "Cookie" is "__Host-fundus_session=unknown"
    When I send POST "/api/platform/v1/organization/teams"
    Then the response status is <status>

    Examples:
      | host                | origin                     | status |
      | localhost:80        | http://localhost           | 404    |
      | shop.localhost:3000 | http://shop.localhost:3000 | 404    |
      | 127.0.0.1:3000      | http://127.0.0.1:3000      | 404    |
      | [::1]:3000          | http://[::1]:3000          | 404    |
      | shop.example:443    | https://shop.example       | 404    |
      | shop.example        | http://shop.example        | 403    |
      | localhost.example   | http://localhost.example   | 403    |
