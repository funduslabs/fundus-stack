Feature: The host loads the modules of the tenant by their module configuration
  `app-platform` is the only Module Federation host. The service serves it on every tenant origin. After sign-in
  it reads the session and the modules of the organization, loads each
  module's `./module` from `/_modules/<slug>/`, checks it and registers its
  plugins: pages, navigation and home widgets. Whether a module is active
  for the user is decided by its `isEnabled`; a module of a product that is
  not enabled for the organization is not in the list and never loaded.
  These scenarios open the host in a browser (jsdom) with the sample module
  `notes` built when the run starts.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  @smoke
  Scenario: A user for whom the module is enabled sees its pages, navigation and home widget
    When "bob" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, bob"
    And the page has the link "Notebooks" to "/notes/notebooks"
    And the page has the link "Open Notes" to "/notes"
    And the page has no link to "/notes/settings"
    And the page shows "Recent notes"
    And the stub product received GET "/modules/notes/mf-manifest.json" without credentials
    And the page has no script errors

  Scenario: The module's pages render with its own platform object
    When "bob" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Hello bob, these are your notebooks in notes"
    And the page has no script errors

  Scenario: Withdrawn access hides the module's pages
    Given "bob" opens "/" of tenant "acme" in the browser
    And the page has the link "Notebooks" to "/notes/notebooks"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the response status is 204
    When "bob" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Page Not Found"
    And the page has no link to "/notes"

  Scenario: For a member without the use permission the module is not enabled
    When "carol" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, carol"
    And the page shows "No products yet"
    And the page has no link to "/notes"
    And the page does not show "Recent notes"

  Scenario: The pages of a module that is not enabled for the user are not found
    When "carol" opens "/notes/notebooks" of tenant "acme" in the browser
    Then the page shows the heading "Page Not Found"

  Scenario: Without the product enabled nobody loads its module
    Given an organization "globex" with the owner "dave"
    When "dave" opens "/" of tenant "globex" in the browser
    Then the page shows "No products yet"
    And the stub product received no request below "/modules/notes/"

  Scenario: Without a session the host shows the sign-in
    When I open "/" of tenant "acme" in the browser
    Then the page shows the heading "Sign In to Fundus"
