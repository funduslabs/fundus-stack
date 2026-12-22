Feature: Remove the certificate authority of an address
  A service removes one of its entries with the ETag it last read. An entry
  of another service is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And I remember the response value "/data/id" as "authority"
    And I remember the response header "ETag" as "etag"

  @operation:deleteAddressCertificateAuthority:204
  @event:platform.address_certificate_authority.deleted
  Scenario: A service removes its entry, an event reports it, and the origin is free again
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.address_certificate_authority.deleted"
    And the request header "If-Match" is "{etag}"
    When "notes" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.address_certificate_authority.deleted"
    And the delivery value "/data/addressCertificateAuthorityId" is "{authority}"
    And the delivery value "/data/origin" is "https://service.acme.example.com:8443"
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 404
    Given the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "wiki" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 201

  @operation:deleteAddressCertificateAuthority:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "notes" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 412

  @operation:deleteAddressCertificateAuthority:428
  Scenario: A removal without an ETag is refused
    When "notes" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 428

  @operation:deleteAddressCertificateAuthority:404
  Scenario: The entry of another service is not found
    Given the product "wiki" holds a credential for "acme"
    And the request header "If-Match" is "{etag}"
    When "wiki" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:deleteAddressCertificateAuthority:403
  Scenario: A user removes no entry
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:deleteAddressCertificateAuthority:401
  Scenario: Without a credential nobody removes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 401

  @operation:deleteAddressCertificateAuthority:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "notes" sends DELETE "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 429
