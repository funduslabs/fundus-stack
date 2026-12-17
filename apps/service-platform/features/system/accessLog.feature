Feature: Access log of the installation
  Only service-gateway writes an access log (policy § 10.4 (1)): one entry
  for every request it forwards, with the method, the path template of the
  OpenAPI document of the service that serves it (§ 10.6 (2)), the status,
  the duration and the tenant once it is known. It never holds the path of
  the request, its query, the caller (`sub`, `act`), the client's address or
  the user agent, and no other service logs a request it handled. A path
  that no document has a template for is logged with a template in which
  every part the client chose is a parameter.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"

  Scenario: A product call is logged once, with the template of the product's document
    When "alice" sends GET "/api/notes/v1/items/item-{scenario}?filter=secret-{scenario}" to tenant "acme"
    Then the response status is 200
    And the installation logs the request once, with the path "/api/notes/v1/items/{id}"
    And the access log entry has the status 200 and the tenant of the organization "acme"
    And the access log entry holds neither "item-{scenario}" nor "secret-{scenario}"

  Scenario: A platform call is logged once, with the template of the platform's document
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200
    And the installation logs the request once, with the path "/api/platform/v1/organization/users/{id}"
    And the access log entry has the status 200 and the tenant of the organization "acme"
    And the access log entry holds neither "{alice.id}" nor "?"

  Scenario Outline: A path without a template is logged with parameters for what the client chose
    When "alice" sends GET "<path>" to tenant "acme"
    Then the installation logs the request once, with the path "<template>"
    And the access log entry holds neither "<secret>" nor "?"

    Examples:
      | path                                        | template           | secret                |
      | /api/notes/v1/unknown/thing-{scenario}?q=1  | /api/notes/{path}  | thing-{scenario}      |
      | /api/nothing-{scenario}/v1/things           | /api/{slug}/{path} | nothing-{scenario}    |
      | /api/x-unknown-{scenario}/v1/things         | /api/x-{name}/{path} | x-unknown-{scenario} |
      | /_modules/notes/1.0.0/file-{scenario}.js    | /_modules/{path}   | file-{scenario}       |
      | /console/users/usr-{scenario}               | /{path}            | usr-{scenario}        |
