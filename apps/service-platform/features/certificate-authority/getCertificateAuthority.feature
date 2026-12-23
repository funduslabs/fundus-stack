Feature: Get the certificate authority of your organization
  Every organization has a certificate authority of its own, which signs the
  client certificates the gateway presents to the organization's customer
  services and customer modules. Their servers trust it, and only it, so the
  members who configure such a server read its certificate: the PEM, its
  fingerprint and how long it is valid. Its private key never leaves the
  platform and is never part of an answer.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:getCertificateAuthority:200
  Scenario: A member reads the certificate of the organization's authority
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/certificate-authority" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "certificate-authorities"
    And the response value "/data/id" is "{acme.id}"
    And the response has the value "/data/attributes/fingerprintSha256"
    And the response has the value "/data/attributes/validUntil"
    And the response contains no private key
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getCertificateAuthority:200
  Scenario: Every organization has an authority of its own
    Given an organization "globex" with the owner "gary"
    And "alice" sends GET "/api/platform/v1/organization/certificate-authority" to tenant "acme"
    And I remember the response value "/data/attributes/certificate" as "acmeCertificate"
    When "gary" sends GET "/api/platform/v1/organization/certificate-authority" to tenant "globex"
    Then the response status is 200
    And I remember the response value "/data/attributes/certificate" as "globexCertificate"
    And the value "globexCertificate" differs from the value "acmeCertificate"

  @operation:getCertificateAuthority:200
  Scenario: Sparse fieldsets leave out the rest
    When "alice" sends GET "/api/platform/v1/organization/certificate-authority?fields[certificate-authorities]=fingerprintSha256" to tenant "acme"
    Then the response status is 200
    And the response has the value "/data/attributes/fingerprintSha256"
    And the response has no value "/data/attributes/certificate"

  @operation:getCertificateAuthority:401
  Scenario: Without a session the authority is not shown
    When I send GET "/api/platform/v1/organization/certificate-authority" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getCertificateAuthority:404
  Scenario: The operator address has no organization
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/organization/certificate-authority"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getCertificateAuthority:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/certificate-authority" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
