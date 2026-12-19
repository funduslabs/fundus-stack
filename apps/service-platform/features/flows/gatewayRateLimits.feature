@replica
Feature: The gateway limits the requests of every tenant, credential and client address
  The gateway counts every request it forwards to a service, an operation
  of the platform or a call to a product, in Valkey, so that all its
  replicas count together. A caller it authenticated counts per tenant and
  per credential; a request without a credential that authenticates
  anybody, per client address. Each service has counters of its own.
  Every answer within the limits names them in `RateLimit-Policy` and what
  is left of them in `RateLimit`; beyond one of them the answer is `429`
  `rate_limited` with `Retry-After`. Here two gateways of the scenario,
  with a Valkey of their own, stand in front of the shared platform.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And two gateways limit requests to 6 per tenant, 3 per credential and 2 per client address

  Scenario Outline: A successful answer names the limits of the tenant and of the credential
    When "alice" sends GET "<path>" to tenant "acme" through gateway 1
    Then the response status is 200
    And the response header "RateLimit-Policy" is '"tenant";q=6;w=60, "credential";q=3;w=60'
    And the response header "RateLimit" contains '"tenant";r=5;t='
    And the response header "RateLimit" contains '"credential";r=2;t='

    Examples:
      | path                           |
      | /api/platform/v1/organization |
      | /api/notes/one                 |

  Scenario Outline: Both gateways count the requests of a credential together
    When "alice" sends GET "<path>" to tenant "acme" through gateway 1
    And "alice" sends GET "<path>" to tenant "acme" through gateway 2
    And "alice" sends GET "<path>" to tenant "acme" through gateway 1
    Then the response status is 200
    And the response header "RateLimit" contains '"credential";r=0;t='
    When "alice" sends GET "<path>" to tenant "acme" through gateway 2
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    And the response header "RateLimit" contains '"credential";r=0;t='

    Examples:
      | path                           |
      | /api/platform/v1/organization |
      | /api/notes/one                 |

  Scenario Outline: Both gateways count the requests of a tenant together
    When "alice" sends GET "<path>" to tenant "acme" through gateway 1
    And "alice" sends GET "<path>" to tenant "acme" through gateway 2
    And "bob" sends GET "<path>" to tenant "acme" through gateway 1
    And "bob" sends GET "<path>" to tenant "acme" through gateway 2
    And "carol" sends GET "<path>" to tenant "acme" through gateway 1
    And "carol" sends GET "<path>" to tenant "acme" through gateway 2
    Then the response status is 200
    And the response header "RateLimit" contains '"tenant";r=0;t='
    And the response header "RateLimit" contains '"credential";r=1;t='
    When "carol" sends GET "<path>" to tenant "acme" through gateway 1
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    And the response header "RateLimit" contains '"tenant";r=0;t='

    Examples:
      | path                           |
      | /api/platform/v1/organization |
      | /api/notes/one                 |

  Scenario Outline: Two users behind the same address do not use up each other's limit
    When "alice" sends GET "<path>" to tenant "acme" through gateway 1
    And "alice" sends GET "<path>" to tenant "acme" through gateway 2
    And "alice" sends GET "<path>" to tenant "acme" through gateway 1
    And "alice" sends GET "<path>" to tenant "acme" through gateway 2
    Then the response status is 429
    When "bob" sends GET "<path>" to tenant "acme" through gateway 1 from the address of "alice"
    Then the response status is 200
    And the response header "RateLimit" contains '"credential";r=2;t='

    Examples:
      | path                           |
      | /api/platform/v1/organization |
      | /api/notes/one                 |

  Scenario Outline: A request without a credential counts against its client address
    When I send GET "<path>" to tenant "acme" through gateway 1
    And I send GET "<path>" to tenant "acme" through gateway 2
    Then the response status is <status>
    And the response header "RateLimit-Policy" is '"client";q=2;w=60'
    And the response header "RateLimit" contains '"client";r=0;t='
    When I send GET "<path>" to tenant "acme" through gateway 1
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    When "alice" sends GET "<path>" to tenant "acme" through gateway 2
    Then the response status is <signed in>

    Examples:
      | path                           | status | signed in |
      | /api/platform/v1/organization | 401    | 200       |
      | /api/notes/one                 | 401    | 200       |
