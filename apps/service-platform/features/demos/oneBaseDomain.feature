Feature: An installation without a domain for demos has one base domain
  Without `platform.demos.baseDomain` demos are addressed like every other
  tenant: host name, issuer, redirect addresses, session cookie and links in
  mails come from `platform.baseDomain`, and no other name below it is taken.

  Background:
    Given "olga" is signed in as an operator

  @smoke @operation:createTenant:201
  Scenario Outline: A new <kind> is below the base domain, with its issuer, session cookie and link there
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test"<demo> } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response value "/data/attributes/host" is "initech-{scenario}.platform.test:{servicePort}"
    And "peter" receives a mail with the subject "You are invited to Initech"
    And the mail contains "http://initech-{scenario}.platform.test:{servicePort}/invitations/accept#token="
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    Given the request header "Host" is "initech-{scenario}.platform.test:{servicePort}"
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 200
    And the response value "/issuer" is "http://initech-{scenario}.platform.test:{servicePort}/"
    And the response value "/authorization_endpoint" is "http://initech-{scenario}.platform.test:{servicePort}/api/platform/v1/auth/oauth/authorize"
    Given the request header "Host" is "initech-{scenario}.platform.test:{servicePort}"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Peter" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances"
    Then the response status is 201
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"

    Examples:
      | kind   | demo                                                     |
      | tenant |                                                          |
      | demo   | , "isDemo": true, "expiresAt": "2099-01-15T10:00:00.000Z" |

  @operation:createTenant:201
  Scenario Outline: Every address an operator enters stays possible for a <kind>
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "host": "<host>", "ownerEmail": "peter.{scenario}@mail.test"<demo> } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response value "/data/attributes/host" is "<host>"

    Examples:
      | kind   | host                                                | demo                                                      |
      | tenant | initech-{scenario}.demo.platform.test:{servicePort} |                                                           |
      | demo   | initech-{scenario}.elsewhere.test:{servicePort}     | , "isDemo": true, "expiresAt": "2099-01-15T10:00:00.000Z" |
