Feature: The pages of the secrets in the console
  People manage the secrets of their organization in the console, at
  `/organization/secrets`. These scenarios use the pages of `app-platform` in a real
  browser against the service, with a secret source of the scenario.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" created the secret folder "/payments" in "acme"

  @smoke
  Scenario: An owner creates a secret and reveals its value
    Given "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    When "alice" opens "/organization/secrets?path=/payments" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    Then the real browser shows the heading "Secrets"
    When the user clicks the button "New Secret" in the real browser
    And the user fills in "Name" with "API_KEY" in the real browser
    And the user fills in "Value" with "test-value-{scenario}" in the real browser
    And the user clicks the button "Create Secret" in the real browser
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
    When "alice" opens "/organization/secrets?reference=secret%3A%2F%2Fpayments%2FAPI_KEY" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    Then the real browser shows the heading "API_KEY"
    And the real browser shows "notes/notebook:nb1"
    When the user clicks the button "Delete" in the real browser
    And the user clicks the button "Delete Secret" in the real browser
    Then the real browser shows "Services still use it"

  Scenario: An owner opens a path of a secret source as a folder
    Given the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value-{scenario}" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    When "alice" opens "/organization/secrets" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "New Folder" in the real browser
    And the user fills in "Name" with "vault" in the real browser
    And the user chooses "From source" in the real browser
    And the user chooses the option "The vault" of "Secret source" in the real browser
    And the user clicks the button "kv" in the real browser
    And the user clicks the button "Create Folder" in the real browser
    Then the real browser shows "The secret source “The vault” holds what is in this folder"
    When the user clicks the link "db" in the real browser
    And the user clicks the link "DB_PASSWORD" in the real browser
    Then the real browser shows the heading "DB_PASSWORD"
    And the real browser does not show "source-value-{scenario}"

  Scenario: An owner creates an ordinary folder and deletes it again
    When "alice" opens "/organization/secrets" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "New Folder" in the real browser
    And the user fills in "Name" with "mail" in the real browser
    And the user clicks the button "Create Folder" in the real browser
    Then the real browser shows "The folder “mail” was created."
    And the real browser shows "This folder is empty"
    When the user clicks the button "More Actions" in the real browser
    And the user clicks the menu item "Delete Folder" in the real browser
    And the user clicks the button "Delete Folder" in the real browser
    Then the real browser shows "The folder “/mail” was deleted."

  Scenario: A key of several lines is stored, replaced and shown as it was pasted
    Given "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    When "alice" opens "/organization/secrets?path=/payments" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "New Secret" in the real browser
    And the user fills in "Name" with "TLS_KEY" in the real browser
    And the user pastes into "Value" in the real browser:
      """
      -----BEGIN FAKE KEY-----
      Zmlyc3QgbGluZQ
        c2Vjb25kIGxpbmU
      -----END FAKE KEY-----
      """
    And the user clicks the button "Create Secret" in the real browser
    And the user clicks the link "TLS_KEY" in the real browser
    And the user clicks the button "Reveal" in the real browser
    Then the real browser shows exactly the lines:
      """
      -----BEGIN FAKE KEY-----
      Zmlyc3QgbGluZQ
        c2Vjb25kIGxpbmU
      -----END FAKE KEY-----
      """
    When the user clicks the button "Hide" in the real browser
    And the user clicks the button "Replace Value" in the real browser
    And the user pastes into "New value" in the real browser:
      """
      -----BEGIN NEW FAKE KEY-----
      dGhpcmQgbGluZQ
      -----END NEW FAKE KEY-----
      """
    And the user submits the open dialog with "Replace Value" in the real browser
    Then the real browser shows "The value of “TLS_KEY” was replaced."
    When the user clicks the button "Reveal" in the real browser
    Then the real browser shows exactly the lines:
      """
      -----BEGIN NEW FAKE KEY-----
      dGhpcmQgbGluZQ
      -----END NEW FAKE KEY-----
      """
    When the user clicks the button "Delete" in the real browser
    And the user clicks the button "Delete Secret" in the real browser
    Then the real browser shows "“TLS_KEY” was deleted."

  Scenario: An owner gives a right on a folder and takes it away
    Given the organization "acme" has the member "bob"
    When "alice" opens "/organization/secrets?path=/payments" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the tab "Access" in the real browser
    Then the real browser shows "Nobody was given a right on this folder."
    When the user clicks the button "Give Access" in the real browser
    And the user chooses the option "Use" of "Right" in the real browser
    And the user clicks the checkbox "bob" in the real browser
    And the user submits the open dialog with "Give Access" in the real browser
    Then the real browser shows "Access was given."
    When the user clicks the button "Remove bob" in the real browser
    Then the real browser shows "The access of “bob” was taken away."
    And the real browser shows "Nobody was given a right on this folder."

  Scenario: An owner imports a .env file and replaces what the folder has
    Given "alice" stored the secret "API_KEY" with the value "test-value" in the folder "/payments" of "acme"
    When "alice" opens "/organization/secrets?path=/payments" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "More Actions" in the real browser
    And the user clicks the menu item "Import .env" in the real browser
    And the user pastes into "Content" in the real browser:
      """
      API_KEY=new-test-value
      SMTP_PASSWORD="other-test-value"
      """
    And the user clicks the button "Import" in the real browser
    Then the real browser shows "The file was imported"
    And the real browser shows "SMTP_PASSWORD"
    And the real browser shows "Left alone"
    When the user clicks the button "Done" in the real browser
    And the user clicks the link "SMTP_PASSWORD" in the real browser
    Then the real browser shows the heading "SMTP_PASSWORD"

  Scenario: An owner registers a secret source, changes it and removes it
    Given a secret source runs
    When "alice" opens "/organization/secrets/sources" of tenant "acme" in a real browser
    And "alice" signs in with the code from the email in the real browser
    And the user clicks the button "New Source" in the real browser
    And the user fills in "Name" with "Ops vault" in the real browser
    And the user fills in "Slug" with "ops-vault" in the real browser
    And the user fills in "URL" with "{source.url}" in the real browser
    And the user clicks the button "Register Source" in the real browser
    Then the real browser shows the heading "Ops vault"
    And the real browser shows "Connected"
    When the user clicks the button "Edit" in the real browser
    And the user fills in "Name" with "Team vault" in the real browser
    And the user clicks the button "Save" in the real browser
    Then the real browser shows the heading "Team vault"
    When the user clicks the button "Delete" in the real browser
    And the user clicks the button "Remove Source" in the real browser
    Then the real browser shows "“Team vault” was removed."
