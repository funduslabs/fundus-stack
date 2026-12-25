@replica
Feature: One replica at a time reminds the operators of deletions
  The reminder is read, queued and recorded in one transaction, which holds
  the lock of the reminders. A replica that does not get the lock sends none.

  Scenario: No reminder is queued while another replica holds the lock, and each is queued once recorded
    Given a fresh installation
    And the service runs on that installation with the deletion period "1s" and reminders every "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And "olga" created the tenant "globex"
    And "olga" created the tenant "initech"
    And "olga" enables the product "notes" of tenant "acme"
    And another replica holds the lock of the reminders
    And "olga" disables the product "notes" of tenant "acme"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    And "olga" sets the status of tenant "initech" to "deletion_due"
    And 1500 milliseconds pass
    When "olga" sets the status of tenant "initech" to "being_deleted"
    And 3000 milliseconds pass
    Then no reminder is recorded for the product "notes" of "acme", nor for "globex" and "initech"
    When the other replica gives the lock of the reminders back
    Then "olga" receives a mail with the subject "Waiting to be deleted" that contains "- Organization globex (globex-{scenario})"
    And the mail contains "- Product notes of organization acme"
    And the mail contains "- Organization initech (initech-{scenario}): being deleted; not confirmed by: "
    And a reminder is recorded for the product "notes" of "acme", and for "globex" and "initech"
