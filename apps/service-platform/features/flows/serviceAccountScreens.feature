Feature: Admins manage service accounts and their API tokens in the console
  The organisation screens of `module-platform` let an admin with
  `platform.manage_service_accounts` create service accounts and their API
  tokens, revoke tokens and suspend accounts without calling the API by
  hand (ADR G-0012 §3, §8). A token's secret is shown once, when it is
  created. These scenarios open the built host in a browser (jsdom) against
  the running service and check the effect through the API.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: An admin creates a service account and a token, then revokes the token
    When "alice" opens "/organization/service-accounts" of tenant "acme" in the browser
    And I press "Create service account" on the page
    And I fill in "Name" with "deploy pipeline" on the page
    And I press "Create" in the dialog on the page
    Then the page shows the heading "deploy pipeline"
    And the page shows "No tokens"
    When I press "Create token" on the page
    And I fill in "Name" with "ci" on the page
    And I press "Create token" in the dialog on the page
    Then the page shows "This is the only time the secret is shown."
    When I use the secret in the field "Secret" as the token of "pipeline"
    And "pipeline" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    When I press "Done" on the page
    And I press "Revoke ci" on the page
    And I press "Revoke" in the dialog on the page
    Then the page shows "ci was revoked."
    And the page shows "No tokens"
    When "pipeline" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 401
    And the page has no script errors

  Scenario: Suspending an account stops its tokens until it is reactivated
    Given the organization "acme" has the service account "robot"
    And "alice" created the API token "robot-token" of the service account "robot" in "acme"
    When "alice" opens "/organization/service-accounts/{robot.id}" of tenant "acme" in the browser
    And I press "Suspend" on the page
    And I press "Suspend" in the dialog on the page
    Then the page has the control "Reactivate"
    When "robot-token" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 401
    When I press "Reactivate" on the page
    Then the page shows "robot was reactivated."
    And the page has the control "Suspend"
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response value "/data/attributes/status" is "active"
    And the page has no script errors

  Scenario: A member without the permission does not see the screens
    Given the organization "acme" has the member "bob"
    When "bob" opens "/" of tenant "acme" in the browser
    Then the page shows the heading "Welcome, bob"
    And the page has no link to "/organization/service-accounts"
