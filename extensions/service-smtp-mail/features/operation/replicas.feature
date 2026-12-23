Feature: Two replicas that store no mails
  The service runs with two replicas behind one address. Neither keeps a mail: nothing but the IDs of sent mails, in
  memory.

  Scenario: Two replicas send mails and write no file
    Given the configuration "replica-1" of the service
    And the platform posts a "sign-in-code" mail to "replica-1@example.com"
    And the configuration "replica-2" of the service
    And the platform posts a "sign-in-code" mail to "replica-2@example.com"
    Then Mailpit "plain" has the mail to "replica-1@example.com"
    And Mailpit "plain" has the mail to "replica-2@example.com"
    And neither replica has written a file
