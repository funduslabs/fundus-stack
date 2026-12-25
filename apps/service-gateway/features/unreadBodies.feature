Feature: A body that a service does not read harms nobody else
  A service may refuse a body that is too large and stop reading it. What it did not read is still in
  the connection then, and the next request on it would wait behind it until the service closes the
  connection. So the gateway uses such a connection for no other request, whatever the service does.

  Background:
    Given a gateway in front of a stub platform

  Scenario Outline: Requests after a body of <bytes> bytes that was not read
    When a client sends 6 bodies of <bytes> bytes to "/api/sample/v1/half-read" at "sample.service.test"
    Then every one of them is answered with 413
    And 12 POSTs to "/api/sample/v1/requests" at "sample.service.test" are answered with 200 without a wait

    Examples:
      | bytes   |
      | 100     |
      | 100000  |
      | 400000  |
      | 5000000 |

  Scenario: Requests after a body that arrives slowly and was not read
    When a client sends 6 bodies of 100000 bytes to "/api/sample/v1/half-read" at "sample.service.test" in parts
    Then every one of them is answered with 413
    And 12 POSTs to "/api/sample/v1/requests" at "sample.service.test" are answered with 200 without a wait

  Scenario: The answer of a service that closes the connection while the body is sent
    When a client sends 60 bodies of 5000000 bytes to "/api/sample/v1/closing" at "sample.service.test"
    Then every one of them is answered with 413
    And 12 POSTs to "/api/sample/v1/requests" at "sample.service.test" are answered with 200 without a wait

  Scenario: A service that closes the connection without an answer
    When a client sends 6 bodies of 5000000 bytes to "/api/sample/v1/cut-off" at "sample.service.test"
    Then every one of them is answered with 502
    And 12 POSTs to "/api/sample/v1/requests" at "sample.service.test" are answered with 200 without a wait
