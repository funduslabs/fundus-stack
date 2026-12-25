@replica
Feature: The weekly reminder of deletions leaves out demos that a service manages
  The service of `platform.demos.service` deletes demos without an operator, so
  the operators are not reminded of them, nor of the data of a product that is
  disabled in one. Without such a service nobody else deletes a demo, and it is
  in the reminder like every tenant.

  Scenario: Operators are reminded of a customer, but of no demo of the service
    Given a fresh installation
    And the service runs on that installation with a service for demos and reminders every "1s"
    And "olga" is signed in as an operator
    And "olga" created the demo "running"
    And "olga" created the demo "ended"
    And "olga" created the tenant "globex"
    And "olga" enables the product "notes" of tenant "running"
    And "olga" disables the product "notes" of tenant "running"
    And "olga" enables the product "notes" of tenant "ended"
    And "olga" disables the product "notes" of tenant "ended"
    And "olga" sets the status of tenant "ended" to "deletion_due"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    Then "olga" receives a mail with the subject "Waiting to be deleted" that contains "- Organization globex (globex-{scenario})"
    And the HTML of the mail does not contain "{running.id}"
    And the HTML of the mail does not contain "{ended.id}"

  Scenario: Without a service for demos operators are reminded of a demo too
    Given a fresh installation
    And the service runs on that installation with the deletion period "30d" and reminders every "1s"
    And "olga" is signed in as an operator
    And "olga" created the demo "ended"
    And "olga" sets the status of tenant "ended" to "deletion_due"
    Then "olga" receives a mail with the subject "Waiting to be deleted" that contains "- Organization ended (ended-{scenario})"
