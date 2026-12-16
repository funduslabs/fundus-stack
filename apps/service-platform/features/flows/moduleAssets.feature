Feature: Module files on the tenant origin
  Browsers never reach the server of a module. Until the module proxy of
  the gateway takes this over, the platform serves the files of a module of
  the installation at `/_modules/<slug>/<path>` by fetching
  `<module url>/<path>`: `GET` and `HEAD` only, without cookies or
  credentials, following no redirect, only for a session of a tenant whose
  module list holds the module (its product is enabled, else `404`), and
  only JavaScript, CSS, JSON, fonts and images, with the media type the
  platform sets. No permission is checked: every user of the tenant loads
  every module's configuration, whose `isEnabled` decides. Browsers
  revalidate the files every time, so a new build is live on the next page load.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  Scenario: A user of the tenant gets a file of the module
    When "bob" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/json"
    And the response header "cache-control" is "private, no-cache"
    And the response header "x-content-type-options" is "nosniff"
    And the response header "etag" is "\"stub\""
    And the response sets no cookie "stub"
    And the response value "/name" is "fundus_notes"
    And the stub product received GET "/modules/notes/mf-manifest.json" without credentials
    And the stub product request has no header "x-forwarded-for"

  Scenario: HEAD answers the headers only
    When "bob" sends HEAD "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/json"
    And the response has no body

  Scenario: A member without the use permission gets the file too: the module's isEnabled decides
    When "carol" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 200

  Scenario: An organization that does not have the product enabled finds no file
    Given an organization "globex" with the owner "dave"
    When "dave" sends GET "/_modules/notes/mf-manifest.json" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"
    And the stub product received no request below "/modules/notes/"

  Scenario: A product that is disabled again serves no file, also to the owner
    Given the product "notes" is not enabled any more for the organization "acme"
    When "bob" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 404
    And the stub product received no request below "/modules/notes/"

  Scenario: Without a session nothing is served
    When I send GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: The access token of a service account is not a session
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario Outline: Only modules of the tenant's list and only files of the allowed types are served
    When "bob" sends GET "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the stub product received no request below "/modules/"

    Examples:
      | path                              |
      | /_modules/wiki/mf-manifest.json   |
      | /_modules/missing/mf-manifest.json |
      | /_modules/notes/index.html        |
      | /_modules/notes/                  |
      | /_modules/notes                   |

  Scenario: A file the product does not have is not found
    When "bob" sends GET "/_modules/notes/static/js/none.js" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A redirect of the product is not followed
    When "bob" sends GET "/_modules/notes/redirect.js" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"

  Scenario: Only GET and HEAD are allowed
    When "bob" sends POST "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 405
    And the response header "allow" is "GET, HEAD"

  Scenario: A path that is not in normalized form is refused
    When "bob" sends GET "/_modules/notes/static/../mf-manifest.json" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: The operator address serves no module files
    When "bob" sends GET "/_modules/notes/mf-manifest.json"
    Then the response status is 404
