Feature: The host loads the products a user may use
  `module-platform` is the only Module Federation host (ADR G-0011 §4,
  ADR G-0016). The service serves it on every tenant origin. After sign-in
  it reads the session and the products whose license gives the
  organization access and whose `<namespace>.use` the user holds, registers
  their remotes, loads each `./routes` below `/_modules/<slug>/<version>/`
  and builds the route tree once. The layout shows the tenant, the user, a
  product switcher and the navigation of the manifests; products the user
  may not use are never loaded. These scenarios open the host in a browser
  (jsdom) with a sample remote of `notes` built with `@funduslabs/build`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And "alice" acquired "notes" in "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  Scenario: A licensed user with the use permission sees the product and its pages
    When "bob" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, bob"
    And the page shows "The products of acme you can use."
    And the page has the link "Notebooks" to "/notes/notebooks"
    And the page has the link "Open Notes" to "/notes"
    And the page has no link to "/notes/settings"
    And the page shows "Recent notes"
    And the stub product received GET "/notes/module/1.4.0/mf-manifest.json" without credentials
    And the page has no script errors

  Scenario: The product's pages render with its own platform object
    When "bob" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Hello bob, these are your notebooks in notes"
    And the page has no script errors

  Scenario: Withdrawn access removes the product's routes when the host starts again
    Given "bob" opens "/" of tenant "acme" in the browser
    And the page has the link "Notebooks" to "/notes/notebooks"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the response status is 204
    And the stub product forgot its requests
    When "bob" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Page not found"
    And the page has no link to "/notes"
    And the stub product received no request below "/notes/module/"

  Scenario: A member without the use permission never loads the product
    When "carol" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, carol"
    And the page shows "No products yet"
    And the page has no link to "/notes"
    And the stub product received no request below "/notes/module/"

  Scenario: A product the user may not use is not found
    When "carol" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Page not found"
    And the stub product received no request below "/notes/module/"

  Scenario: Without a license nobody loads the product
    Given an organization "globex" with the owner "dave"
    When "dave" opens "/" of tenant "globex" in the browser
    Then the page shows "No products yet"
    And the stub product received no request below "/notes/module/"

  Scenario: Without a session the host shows the sign-in
    When I open "/" of tenant "acme" in the browser
    Then the page shows the heading "Sign in to Fundus"
