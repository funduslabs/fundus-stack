Feature: No code and no address in the logs
  A mail carries sign-in codes and invitation links. The service logs neither a code nor an address, also not when
  a delivery fails.

  @chaos
  Scenario: The logs hold neither the code nor the address after mails were sent, refused and not sent
    Given the configuration "plain" of the service
    And the platform posts a "sign-in-code" mail to "log-sent@example.com"
    And the configuration "wrong-password" of the service
    And the platform posts a "sign-in-code" mail to "log-auth@example.com"
    And the configuration "down" of the service
    And the platform posts a "sign-in-code" mail to "log-down@example.com"
    And the configuration "chaos" of the service
    And the mail server refuses every recipient with 550
    And the platform posts a "sign-in-code" mail to "log-refused@example.com"
    When the logs of the service are read
    Then they hold entries of the level "error"
    And no log line holds the sign-in code
    And no log line holds "log-sent@example.com", "log-auth@example.com", "log-down@example.com" or "log-refused@example.com"
