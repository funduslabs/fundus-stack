Feature: Products and applications on the organisation screens of the host
  The host `module-platform` has screens for the organisation's products
  and for the OAuth applications that registered themselves
  (ADR G-0012 §7.4). The products screen is read-only: only operators
  enable and disable products. An administrator blocks an application
  there, which revokes its tokens at once. These scenarios open the built
  host in a browser (jsdom) against the running service.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: The owner sees which products are enabled, read-only
    Given the product "notes" is enabled for the organization "acme"
    When "alice" opens "/organization/products" of tenant "acme" in the browser
    Then the page shows the heading "Products"
    And the page has the link "Products" to "/organization/products"
    And the page shows "Enabled"
    And the page shows "Not enabled"
    And the page shows "Contact us to enable it."
    And the page has no control "Acquire Notes"
    And the page has no control "Disable Notes"
    And the page has no script errors

  Scenario: Blocking an application on the screen ends its tokens
    Given the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200
    When "alice" opens "/organization/applications" of tenant "acme" in the browser
    Then the page shows the heading "Applications"
    And the page shows "{mcp.clientId}"
    When I press "Block mcp" on the page
    And I press "Block" in the dialog on the page
    Then the page has the control "Unblock mcp"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    When I press "Unblock mcp" on the page
    And I press "Unblock" in the dialog on the page
    Then the page has the control "Block mcp"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    And the page has no script errors

  Scenario: A member sees no products page and no applications
    Given the organization "acme" has the member "bob"
    And the application "mcp" is registered in "acme"
    When "bob" opens "/organization/products" of tenant "acme" in the browser
    Then the page has no link to "/organization/products"
    When "bob" opens "/organization/applications" of tenant "acme" in the browser
    Then the page shows "You may not manage applications"
    And the page has no control "Block mcp"
