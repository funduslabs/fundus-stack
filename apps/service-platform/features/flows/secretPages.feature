Feature: The pages of the secrets in the console
  People manage the secrets of their organization in the console, at
  `/secrets`. These scenarios use the pages of `app-platform` in a real
  browser against the service, with a secret source of the scenario.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" created the secret folder "/payments" in "acme"

  Scenario: An owner creates a secret and reveals its value
    Given "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    When "alice" opens "/secrets?path=/payments" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Secrets"
    When the user clicks the button "New secret" in the real browser
    And the user fills in "Name" with "API_KEY" in the real browser
    And the user fills in "Value" with "test-value-{scenario}" in the real browser
    And the user clicks the button "Create secret" in the real browser
    And the user clicks the link "API_KEY" in the real browser
    Then the real browser shows the heading "API_KEY"
    And the real browser does not show "test-value-{scenario}"
    When the user clicks the button "Reveal" in the real browser
    Then the real browser shows "test-value-{scenario}"
    And no log of the installation contains "test-value-{scenario}"

  Scenario: A secret that a service uses says which one when it is to be deleted
    Given the product "notes" is enabled for the organization "acme"
    And "alice" stored the secret "API_KEY" with the value "test-value" in the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/API_KEY", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And the response status is 201
    When "alice" opens "/secrets?reference=secret%3A%2F%2Fpayments%2FAPI_KEY" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    Then the real browser shows the heading "API_KEY"
    And the real browser shows "notes/notebook:nb1"
    When the user clicks the button "Delete" in the real browser
    And the user clicks the button "Delete secret" in the real browser
    Then the real browser shows "Services still use it"

  Scenario: An owner opens a path of a secret source as a folder
    Given the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value-{scenario}" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    When "alice" opens "/secrets" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "New folder" in the real browser
    And the user fills in "Name" with "vault" in the real browser
    And the user chooses "From source" in the real browser
    And the user chooses the option "The vault" of "Secret source" in the real browser
    And the user clicks the button "kv" in the real browser
    And the user clicks the button "Create folder" in the real browser
    Then the real browser shows "The secret source “The vault” holds what is in this folder"
    When the user clicks the link "db" in the real browser
    And the user clicks the link "DB_PASSWORD" in the real browser
    Then the real browser shows the heading "DB_PASSWORD"
    And the real browser does not show "source-value-{scenario}"
