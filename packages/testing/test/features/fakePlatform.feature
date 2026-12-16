Feature: A product runs against the fake platform
  The sample product "notes" verifies the product JWT, calls the platform
  with the platform SDK and delivers its events, as every product does.
  Its features call it through the fake platform's proxy.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And "alice" is a user of "acme"
    And "alice" holds the permission "notes.use"

  Scenario: The product receives a product JWT with the claims of the caller
    When "alice" calls GET "/me" on "notes"
    Then the response status is 200
    And the response value "/data/attributes/sub" is "{alice}"
    And the response value "/data/attributes/client_id" is "platform"
    And the response value "/data/attributes/tenantId" is "{acme}"
    And the response value "/data/attributes/aud" is "notes"
    And the response has no value "/data/attributes/act"
    And the response has no value "/data/attributes/principalType"

  Scenario: An application that calls for a user is named in client_id
    When "alice" calls GET "/me" on "notes" through the application "claude"
    Then the response status is 200
    And the response value "/data/attributes/client_id" is "{claude}"

  Scenario: A service account calls the product
    Given "robot" is a service account of "acme"
    And "robot" holds the permission "notes.use"
    When "robot" calls GET "/me" on "notes"
    Then the response status is 200
    And the response value "/data/attributes/client_id" is "{robot}"

  Scenario: The proxy opens a new connection to the product for every call
    # A kept-alive connection the product closes while the proxy reuses it would fail the call with 502.
    When "alice" calls GET "/me" on "notes"
    And "alice" calls GET "/me" on "notes"
    Then the response status is 200
    And the last two responses came over different connections to the product

  Scenario: Without the use permission the proxy refuses the call
    Given "bob" is a user of "acme"
    When "bob" calls GET "/me" on "notes"
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    And the response has the header "x-fundus-fake-platform-error"

  Scenario: A product that is not enabled any more answers like one that does not exist
    Given the product is not enabled any more for the organization "acme"
    When "alice" calls GET "/me" on "notes"
    Then the response status is 404
    And the response value "/errors/0/code" is "not_found"
    When the product is enabled again for the organization "acme"
    And "alice" calls GET "/me" on "notes"
    Then the response status is 200

  Scenario: An organization that has not enabled the product is refused as well
    Given the product "notes" is not enabled for the organization "initech"
    And "dave" is a user of "initech"
    When "dave" calls GET "/me" on "notes"
    Then the response status is 404
    And the response value "/errors/0/code" is "not_found"

  Scenario: The product checks a route's permission itself, the proxy only the use permission
    When "alice" calls GET "/admin/stats" on "notes"
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    Given "alice" holds the permission "notes.manage"
    When "alice" calls GET "/admin/stats" on "notes"
    Then the response status is 200

  Scenario: The product writes relationships and delivers an event
    When "alice" calls POST "/notebooks" on "notes" with:
      """
      {"data": {"type": "notebooks"}}
      """
    Then the response status is 201
    And I remember the response value "/data/id" as "notebook"
    And SpiceDB has the relationship "notes/notebook:{notebook}#tenant@tenant:{acme}"
    And SpiceDB has the relationship "notes/notebook:{notebook}#owner@user:{alice}"
    And the platform received the event "notes.notebook.created" with:
      """
      {"tenantId": "{acme}", "actor": {"type": "user", "id": "{alice}"}, "data": {"notebookId": "{notebook}"}}
      """

  Scenario: Authorisation answers stay inside the caller's organization
    Given the product "notes" is enabled for the organization "globex"
    And "erin" is a user of "globex"
    And "erin" holds the permission "notes.use"
    And the relationship "notes/notebook:nbk_acme1#tenant@tenant:{acme}" exists
    And the relationship "notes/notebook:nbk_acme1#owner@user:{alice}" exists
    When "alice" calls GET "/notebooks" on "notes"
    Then the response status is 200
    And the response lists the resources "nbk_acme1" in this order
    When "erin" calls GET "/notebooks" on "notes"
    Then the response status is 200
    And the response lists 0 resources
    And SpiceDB has no relationship "notes/notebook:nbk_acme1#owner@user:{erin}"
