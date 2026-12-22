Feature: Secret values in PostgreSQL
  The secret store keeps a value only encrypted, bound to its tenant, folder
  and id. Whoever reads the database learns no value, and whoever writes it
  cannot make the platform show a value somewhere else. The final deletion of
  a tenant deletes its key, so what a backup still holds stays unreadable.

  Scenario: A value is stored encrypted, and works in no other row
    Given an organization "acme" with the owner "alice"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "plain-{scenario}" in the folder "/payments" of "acme"
    And "alice" stored the secret "API_KEY" with the value "other-{scenario}" in the folder "/payments" of "acme"
    And "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    Then the schema "platform" holds "plain-{scenario}" in no table
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response value "/meta/secret" is "plain-{scenario}"
    When the encrypted value of the secret "DB_PASSWORD" is copied to the secret "API_KEY"
    And "alice" sends POST "/api/platform/v1/secrets/{API_KEY}/reveal" to tenant "acme"
    Then the response status is 500
    And the response does not contain "plain-{scenario}"

  Scenario: A transaction sees only the folders and secrets of its tenant
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "plain" in the folder "/payments" of "acme"
    Then a transaction of tenant "acme" sees 1 secret of tenant "acme"
    And a transaction of tenant "globex" sees 0 secrets of tenant "acme"

  @replica
  Scenario: The final deletion of a tenant leaves neither its secrets nor its keys
    Given a fresh installation
    And the service runs on that installation with the deletion period "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And the database of that installation holds a folder, a secret, and a right and a binding of the service "notes" of tenant "acme"
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And 1500 milliseconds pass
    And "olga" sets the status of tenant "acme" to "being_deleted"
    When every service confirmed in the database of that installation that it deleted the data of tenant "acme"
    Then the database of that installation soon holds no row of tenant "acme"

  @replica
  Scenario: The final deletion of a product's data ends its rights and bindings, so the secret can be deleted
    Given a fresh installation
    And the service runs on that installation with the deletion period "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And "olga" enables the product "notes" of tenant "acme"
    And the database of that installation holds a folder, a secret, and a right and a binding of the service "notes" of tenant "acme"
    And "olga" disables the product "notes" of tenant "acme"
    And 1500 milliseconds pass
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.product.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And the database of that installation soon holds no right and no binding of the service "notes"
