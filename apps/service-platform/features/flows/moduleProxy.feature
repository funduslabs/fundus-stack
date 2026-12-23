Feature: The module proxy serves module files on the tenant origin
  Browsers never reach the server of a module. The module proxy of
  `service-gateway` serves the files of the tenant's modules at
  `/_modules/<slug>/<path>` by fetching `<module url>/<path>`: `GET` and
  `HEAD` only, without cookies, credentials, the query or the client's
  address, following no redirect, only for the user session of a tenant
  whose module list holds the module (its product is enabled, else `404`),
  and only JavaScript, CSS, JSON, fonts and images, with the media type the
  gateway sets. No permission, version or license is checked: every user of
  the tenant loads every module's configuration, whose `isEnabled` decides.
  The entry and every other file without a content hash in its name are
  fetched every time and revalidated by the browser, so a new build is live
  on the next page load. A file with a content hash in its name is fetched
  once per tenant and module and then served from Valkey.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  @smoke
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

  Scenario: A new build of the entry is live on the next request, without a change of configuration
    Given the module server of "notes" serves "mf-manifest.json" with '{"build": "first-build"}'
    When "bob" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response value "/build" is "first-build"
    Given the module server of "notes" serves "mf-manifest.json" with '{"build": "second-build"}'
    When "bob" sends GET "/_modules/notes/mf-manifest.json" to tenant "acme"
    Then the response status is 200
    And the response header "cache-control" is "private, no-cache"
    And the response value "/build" is "second-build"
    And the stub product received 2 requests for "/modules/notes/mf-manifest.json"

  Scenario: A file with a content hash in its name is fetched once and then served from the cache
    Given the module server of "notes" serves "static/app.0123abcd.json" with '{"build": "first-build"}'
    When "bob" sends GET "/_modules/notes/static/app.0123abcd.json" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/json"
    And the response header "cache-control" is "private, max-age=31536000, immutable"
    Given the module server of "notes" serves "static/app.0123abcd.json" with '{"build": "second-build"}'
    When "carol" sends GET "/_modules/notes/static/app.0123abcd.json" to tenant "acme"
    Then the response status is 200
    And the response header "cache-control" is "private, max-age=31536000, immutable"
    And the response header "x-content-type-options" is "nosniff"
    And the response value "/build" is "first-build"
    And the stub product received 1 request for "/modules/notes/static/app.0123abcd.json"

  Scenario: A cached file of one tenant is never served to another
    Given an organization "globex" with the owner "dave"
    And the product "notes" is enabled for the organization "globex"
    And the module server of "notes" serves "static/app.4567cdef.json" with '{"build": "the-build-acme-got"}'
    When "bob" sends GET "/_modules/notes/static/app.4567cdef.json" to tenant "acme"
    Then the response status is 200
    Given the module server of "notes" serves "static/app.4567cdef.json" with '{"build": "the-build-globex-got"}'
    When "dave" sends GET "/_modules/notes/static/app.4567cdef.json" to tenant "globex"
    Then the response status is 200
    And the response value "/build" is "the-build-globex-got"
    And the stub product received 2 requests for "/modules/notes/static/app.4567cdef.json"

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
      | path                               |
      | /_modules/wiki/mf-manifest.json    |
      | /_modules/missing/mf-manifest.json |
      | /_modules/notes/index.html         |
      | /_modules/notes/                   |
      | /_modules/notes                    |

  Scenario: A file the module's server does not have is not found
    When "bob" sends GET "/_modules/notes/static/js/none.js" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A redirect of the module's server is not followed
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
