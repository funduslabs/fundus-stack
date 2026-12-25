Feature: Limit of a request body
  Every operation reads at most 1 MiB of a request body, unless it names a limit of its own, and
  answers a larger one with 413. The bytes are counted as they arrive, so a body without a declared
  length has the same limit, and an `Idempotency-Key` changes nothing about it.

  Background:
    Given a tenant "acme"

  Scenario Outline: A sign-in with a body of <bytes> bytes <key> an Idempotency-Key is refused
    When a body of <bytes> bytes without a length is posted <key> an Idempotency-Key to "/api/platform/v1/auth/sign-ins" of tenant "acme"
    Then the response status is 413
    And the response is the error "request_too_large"

    Examples:
      | bytes   | key     |
      | 1100000 | without |
      | 1100000 | with    |
      | 5000000 | without |
      | 5000000 | with    |

  Scenario: A token request with a body above the limit is refused
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    When a body of 1100000 bytes without a length is posted without an Idempotency-Key to "/api/platform/v1/auth/oauth/token" of tenant "acme"
    Then the response status is 413
    And the response value "/error" is "invalid_request"

  Scenario: A body within the limit is read
    When a body of 1000000 bytes without a length is posted with an Idempotency-Key to "/api/platform/v1/auth/sign-ins" of tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
