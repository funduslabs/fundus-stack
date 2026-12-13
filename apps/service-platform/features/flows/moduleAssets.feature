Feature: Module assets on the tenant origin
  Browsers never reach a product's origin (ADR G-0016 §3.3). The platform
  serves the files of a product's module at
  `/_modules/<slug>/<version>/<path>` by fetching
  `<origin>/module/<version>/<path>`: `GET` and `HEAD` only, without
  cookies or credentials, following no redirect, only for the accepted
  version of an `available` product, only for a session of a tenant that has
  the product enabled (else `404`) and whose user holds `<namespace>.use`, and only
  JavaScript, CSS, JSON, fonts and images, with the media type the platform
  sets. Browsers revalidate them every time, so revoked access is not
  served from a cache.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  Scenario: A user with the use permission gets a file of the accepted version
    When "bob" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/json"
    And the response header "cache-control" is "private, no-cache"
    And the response header "x-content-type-options" is "nosniff"
    And the response header "etag" is "\"stub\""
    And the response sets no cookie "stub"
    And the response value "/name" is "fundus_notes"
    And the stub product received GET "/notes/module/1.4.0/mf-manifest.json" without credentials
    And the stub product request has no header "x-forwarded-for"

  Scenario: HEAD answers the headers only
    When "bob" sends HEAD "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/json"
    And the response has no body

  Scenario: A member without the use permission is refused
    When "carol" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the stub product received no request below "/notes/module/"

  Scenario: An organization that does not have the product enabled finds no file
    Given an organization "globex" with the owner "dave"
    When "dave" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"
    And the stub product received no request below "/notes/module/"

  Scenario: A product that is disabled again serves no file, also to the owner
    Given the product "notes" is not enabled any more for the organization "acme"
    When "bob" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 404
    And the stub product received no request below "/notes/module/"

  Scenario: Without a session nothing is served
    When I send GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: A personal access token is not a session
    Given "bob" created the personal access token "bobs-token" in "acme"
    When "bobs-token" sends GET "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario Outline: Only the accepted version of an available product is served
    When "bob" sends GET "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the stub product received no request below "/notes/module/"

    Examples:
      | path                                     |
      | /_modules/notes/1.3.0/mf-manifest.json   |
      | /_modules/legacy/0.1.0/mf-manifest.json  |
      | /_modules/missing/1.0.0/mf-manifest.json |
      | /_modules/notes/1.4.0/index.html         |
      | /_modules/notes/1.4.0/                   |
      | /_modules/notes                          |

  Scenario: A file the product does not have is not found
    When "bob" sends GET "/_modules/notes/1.4.0/static/js/none.js" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A redirect of the product is not followed
    When "bob" sends GET "/_modules/notes/1.4.0/redirect.js" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"

  Scenario: Only GET and HEAD are allowed
    When "bob" sends POST "/_modules/notes/1.4.0/mf-manifest.json" to tenant "acme"
    Then the response status is 405
    And the response header "allow" is "GET, HEAD"

  Scenario: A path that is not in normalized form is refused
    When "bob" sends GET "/_modules/notes/1.4.0/static/../mf-manifest.json" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: The operator address serves no module files
    When "bob" sends GET "/_modules/notes/1.4.0/mf-manifest.json"
    Then the response status is 404
