@contract @webhooks
Feature: Contract: the service receives only signed webhooks, once
  A service that receives Standard Webhooks (ADR G-0011 §8.3) refuses a
  delivery that is unsigned, signed with another secret or older than the
  5-minute tolerance without processing it, and is idempotent by
  `webhook-id`: a delivery that arrives again, signed anew, is accepted and
  not processed twice.

  Background:
    Given the service is ready for the contract tests

  Scenario Outline: A delivery <signature> is refused
    When a webhook delivery "<signature>" is posted to the service
    Then the response status is 401
    And the service processed the delivery 0 times

    Examples:
      | signature                  |
      | without a signature        |
      | signed with another secret |
      | signed ten minutes ago     |

  Scenario: A replayed delivery is accepted and ignored
    When a signed webhook delivery is posted to the service twice
    Then the service accepted every delivery
    And the service processed the delivery 1 time
