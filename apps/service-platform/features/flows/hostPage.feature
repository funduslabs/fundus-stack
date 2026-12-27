Feature: The host page on the tenant origin
  The gateway forwards the host page to the image of `app-platform`: on a
  tenant origin every `GET` and `HEAD` outside the API, the module files and
  the services' own paths answers a file of the host's build or, for every
  other path, its page, with a Content Security Policy the gateway sets that
  allows scripts, styles and connections of the tenant origin only. Style
  elements that libraries add at runtime need the nonce the page carries; a
  fresh one for every answer. The router of the host handles the path. The
  API keeps its JSON answers. One scenario signs in with Chromium (Playwright)
  to see that the built host runs under the policy; the screens themselves are
  module tests of `app-platform`.

  Background:
    Given a tenant "acme"

  @smoke
  Scenario: A path of the console answers the host page
    When I send GET "/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/html"
    And the response header "cache-control" is "no-store"
    And the response header "content-security-policy" matches "^default-src 'self'; script-src 'self'; style-src 'self' 'nonce-[\w-]{43}'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'$"
    And the page carries the style nonce of its Content Security Policy
    And the response header "x-content-type-options" is "nosniff"

  Scenario: Every answer has its own nonce
    When I send GET "/notes/notebooks" to tenant "acme"
    Then I remember the response header "content-security-policy" as "first"
    When I send GET "/notes/notebooks" to tenant "acme"
    Then I remember the response header "content-security-policy" as "second"
    And the value "first" differs from the value "second"

  Scenario: The page binds the browser before its first sign-in request
    When I send GET "/sign-in" to tenant "acme"
    Then the response status is 200
    And the response sets the cookie "fundus_browser" with "Path=/api/platform/v1/auth; HttpOnly; Secure; SameSite=Lax"
    Given the request header "cookie" is "fundus_browser=known"
    When I send GET "/sign-in" to tenant "acme"
    Then the response sets no cookie "fundus_browser"

  Scenario: The page itself is served with its policy, also by name
    When I send GET "/index.html" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/html"
    And the response header "content-security-policy" matches "^default-src 'self'; script-src 'self'; style-src 'self' 'nonce-[\w-]{43}'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'$"
    And the page carries the style nonce of its Content Security Policy

  Scenario: A path with a dot is a page of the router
    When I send GET "/notes/releases/v1.2" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/html"

  Scenario: A path below /static without an extension is a page of the router
    When I send GET "/static/reports" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/html"

  Scenario: The start page is the host page
    When I send HEAD "/" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/html"
    And the response has no body

  Scenario: A file the build does not have is not found
    When I send GET "/static/js/none.js" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: The API is not the host page
    When I send GET "/api/platform/v1/nothing-here" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: The operator address serves no host page
    When I send GET "/notes"
    Then the response status is 404

  Scenario: A host without a tenant serves no host page
    Given the request header "Host" is "nobody-{scenario}.platform.test"
    When I send GET "/notes"
    Then the response status is 404

  @smoke
  Scenario: The sign-in and the console run under the policy in a real browser
    Given an organization "globex" with the owner "gina"
    When "gina" opens "/" of tenant "globex" in a real browser
    Then the real browser shows the heading "Sign In to Fundus"
    When "gina" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Welcome, gina"
    And the real browser reported no Content Security Policy violation
