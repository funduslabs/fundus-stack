Feature: Whether mails can go out (getStatus)
  The platform asks `GET /status` of the contract whether mails can go out. The service connects to its mail server
  and signs in, without sending anything.

  @smoke @operation:getStatus:200
  Scenario: The service names the version of the contract when its mail server takes mails
    Given the configuration "auth" of the service
    When the client of the platform asks for the status
    Then the status names the contract version "1.0.0"

  @operation:getStatus:401
  Scenario: A request the platform did not sign is refused
    Given the configuration "plain" of the service
    When the status is asked with another secret
    Then the answer is 401 "unauthenticated"

  @operation:getStatus:503
  Scenario Outline: The service says when mails cannot go out
    Given the configuration "<configuration>" of the service
    When the platform asks for the status
    Then the answer is 503 "unavailable" saying "<reason>"

    Examples:
      | configuration  | reason                           |
      | wrong-password | refused the user or the password |
      | down           | cannot be reached                |
      | tls-required   | TLS                              |
