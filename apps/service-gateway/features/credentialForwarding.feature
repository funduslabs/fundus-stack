Feature: What the platform receives of a request's credential
  A service behind the gateway receives exactly one credential: on an
  operation of the platform that is not one of its authorisation server, a
  JWT in `Authorization` and no session cookie and no opaque token. The
  operations of the authorisation server (`x-fundus-credential: forwarded`)
  get the request unchanged, a public operation gets no credential, and an
  operator's session becomes a JWT like a user's. The platform here is a
  stub that records what the gateway sends and serves the platform's OpenAPI
  document.

  Background:
    Given a gateway in front of a stub platform

  @smoke
  Scenario: A session cookie becomes the JWT and the other cookies stay
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}; fundus_browser=abc; __Host-fundus_operator_session=operator-{scenario}"
    When I send GET "/api/platform/v1/organization" through that gateway
    Then the response status is 200
    And the stub platform received the header "authorization" with the JWT it issued
    And the stub platform received the header "cookie" as "fundus_browser=abc"
    And the answer contains no JWT

  @smoke
  Scenario: The access token of a service account becomes the JWT
    Given the request header "Authorization" is "Bearer fcat_{scenario}"
    When I send GET "/api/platform/v1/organization/users" through that gateway
    Then the stub platform received the header "authorization" with the JWT it issued
    And the answer contains no JWT

  Scenario: One exchange serves the requests that follow
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}"
    When I send GET "/api/platform/v1/organization" through that gateway
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}"
    When I send GET "/api/platform/v1/organization/teams" through that gateway
    Then the stub platform was asked for 1 exchange
    And the stub platform received the header "authorization" with the JWT it issued

  Scenario Outline: A credential that authenticates nobody is not passed on
    Given the request header "<header>" is "<value>"
    When I send GET "/api/platform/v1/organization" through that gateway
    Then the stub platform received no header "authorization"
    And the stub platform received no header "cookie"

    Examples:
      | header        | value                            |
      | Cookie        | __Host-fundus_session=unknown    |
      | Authorization | Bearer fcat_unknown-{scenario}   |
      | Authorization | Bearer foat_user-{scenario}      |
      | Authorization | Basic dXNlci17c2NlbmFyaW99OnNlYw== |

  Scenario: A JWT of a service stays
    Given the request header "Authorization" is "Bearer eyJhbGciOiJSUzI1NiJ9.eyJ0ZW5hbnRJZCI6InN0dWIifQ.c2ln"
    When I send GET "/api/platform/v1/organization" through that gateway
    Then the stub platform received the header "authorization" as "Bearer eyJhbGciOiJSUzI1NiJ9.eyJ0ZW5hbnRJZCI6InN0dWIifQ.c2ln"

  Scenario Outline: These operations get the request unchanged
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}"
    And the request header "Authorization" is "Bearer fcat_{scenario}"
    When I send GET "<path>" through that gateway
    Then the stub platform received the header "cookie" as "__Host-fundus_session=user-{scenario}"
    And the stub platform received the header "authorization" as "Bearer fcat_{scenario}"
    And the stub platform was asked for 0 exchanges

    Examples:
      | path                                                                            |
      | /api/platform/v1/auth/sessions/current                                          |
      | /api/platform/v1/auth/oauth/userinfo                                            |
      | /api/platform/v1/auth/mfa-factors                                               |
      | /api/platform/v1/organization/users/01900000-0012-7756-8e6b-6e6f776e0000/sessions |
      | /api/platform/v1/organization/users/01900000-0012-7756-8e6b-6e6f776e0000/mfa-factors     |
      | /api/platform/v1/auth/authorizations/01900000-0012-7756-8e6b-6e6f776e0000        |
      | /api/platform/v1/auth/oauth/jwks                                                |

  Scenario: The session of an operator becomes the JWT
    Given the request header "Cookie" is "__Host-fundus_operator_session=user-{scenario}"
    And the request header "Host" is "operator.stub.test"
    When I send GET "/api/platform/v1/tenants" through that gateway
    Then the stub platform received the header "authorization" with the JWT it issued
    And the stub platform received no header "cookie"

  Scenario: The event stream gets the JWT
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}"
    When I send GET "/api/platform/v1/events" through that gateway
    Then the stub platform received the header "authorization" with the JWT it issued
    And the stub platform received no header "cookie"

  Scenario Outline: A public operation gets no credential
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}; fundus_browser=abc"
    And the request header "Authorization" is "<authorization>"
    When I send GET "/.well-known/fundus-openapi/v1" through that gateway
    Then the stub platform received no header "authorization"
    And the stub platform received the header "cookie" as "fundus_browser=abc"
    And the stub platform was asked for 0 exchanges

    Examples:
      | authorization                   |
      | Bearer fcat_{scenario}          |
      | Bearer eyJhbGciOiJSUzI1NiJ9.eyJ0ZW5hbnRJZCI6InN0dWIifQ.c2ln |

  Scenario: A client cannot make a request look like the gateway's own
    Given the request header "X-Fundus-Admission" is "1"
    And the request header "X-Fundus-Lookup" is "exchange"
    When I send GET "/api/platform/v1/auth/sessions/current" through that gateway
    Then the stub platform received no header "x-fundus-admission"
    And the stub platform received no header "x-fundus-lookup"
    And the stub platform was asked for 0 exchanges

  Scenario: A write of another origin does not reach the platform
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}"
    And the request header "Origin" is "https://evil.example"
    When I send POST "/api/platform/v1/organization/teams" through that gateway
    Then the response status is 403
    And the response is the error "forbidden"
    And the stub platform received no request
