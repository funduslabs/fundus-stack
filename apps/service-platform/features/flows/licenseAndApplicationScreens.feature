Feature: Licenses and applications on the organisation screens of the host
  The host `module-platform` has screens for the organisation's products
  and licenses (ADR G-0012 §12) and for the OAuth applications that
  registered themselves (ADR G-0012 §7.4). An administrator acquires a
  product there, and blocks an application, which revokes its tokens at
  once. These scenarios open the built host in a browser (jsdom) against
  the running service.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: The owner acquires a product on the licenses screen
    When "alice" opens "/organization/products" of tenant "acme" in the browser
    Then the page shows the heading "Products and licenses"
    And the page has the link "Products and licenses" to "/organization/products"
    When I press "Acquire Notes" on the page
    And I press "Enterprise" on the page
    And I press "Acquire" in the dialog on the page
    Then the page has the control "Cancel the license of Notes"
    And the page has no control "Acquire Notes"
    When "alice" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response lists 1 resources
    And the response value "/data/0/attributes/plan" is "enterprise"
    And the response value "/data/0/attributes/status" is "active"
    And the page has no script errors

  Scenario: The owner changes the plan on the licenses screen
    Given "alice" acquired "notes" in "acme"
    When "alice" opens "/organization/products" of tenant "acme" in the browser
    And I press "Change the plan of Notes" on the page
    And I press "Enterprise" on the page
    And I press "Change plan" in the dialog on the page
    Then the page shows "Plan of Notes changed."
    When "alice" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response value "/data/0/attributes/plan" is "enterprise"

  Scenario: The owner cancels a trial on the licenses screen
    Given "alice" acquired "notes" in "acme"
    When "alice" opens "/organization/products" of tenant "acme" in the browser
    And I press "Cancel the license of Notes" on the page
    And I press "Cancel license" in the dialog on the page
    Then the page has the control "Renew the license of Notes"
    When "alice" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response value "/data/0/attributes/status" is "cancelled"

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

  Scenario: A member sees the licenses read-only and no applications
    Given the organization "acme" has the member "bob"
    And the application "mcp" is registered in "acme"
    When "bob" opens "/organization/products" of tenant "acme" in the browser
    Then the page shows "You can see the licenses but not change them"
    And the page has no control "Acquire Notes"
    And the page has no link to "/organization/products"
    When "bob" opens "/organization/applications" of tenant "acme" in the browser
    Then the page shows "You may not manage applications"
    And the page has no control "Block mcp"
