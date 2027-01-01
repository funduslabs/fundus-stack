Feature: Change the certificate authority of an address
  A service replaces the certificate authority of its entry, for example
  when the customer renews it, with the ETag it last read. The origin never
  changes. An entry of another service is not found.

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

  @operation:updateAddressCertificateAuthority:200
  @event:platform.address_certificate_authority.updated
  Scenario: A service replaces the authority and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.address_certificate_authority.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "origin": "https://other.example.com", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 200
    And the response has the value "/data/attributes/certificateAuthority"
    And the response value "/data/attributes/origin" is "https://service.acme.example.com:8443"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.address_certificate_authority.updated"
    And the delivery value "/data/addressCertificateAuthorityId" is "{authority}"
    And the delivery value "/data/changed/0" is "certificateAuthority"

  @operation:updateAddressCertificateAuthority:200
  @event:platform.address_certificate_authority.updated
  Scenario: A service blocks an address, which forgets its authority, and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.address_certificate_authority.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": null, "isBlocked": true } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/certificateAuthority" is "null"
    And the response value "/data/attributes/isBlocked" is "true"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.address_certificate_authority.updated"
    And the delivery value "/data/changed/0" is "certificateAuthority"
    And the delivery value "/data/changed/1" is "isBlocked"

  @operation:updateAddressCertificateAuthority:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 412
    And the response matches the documented schema

  @operation:updateAddressCertificateAuthority:428
  Scenario: A change without an ETag is refused
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  @operation:updateAddressCertificateAuthority:422
  Scenario: A certificate authority that is no PEM is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "not a certificate" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/certificateAuthority"
    And the response matches the documented schema

  @operation:updateAddressCertificateAuthority:400
  Scenario: A block that is neither on nor off is a bad request
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "isBlocked": null } } }
      """
    When "notes" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:updateAddressCertificateAuthority:404
  Scenario: The entry of another service is not found and stays as it is
    Given the product "wiki" holds a credential for "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "wiki" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response header "etag" is "{etag}"

  @operation:updateAddressCertificateAuthority:403
  Scenario: A user changes no authority
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:updateAddressCertificateAuthority:401
  Scenario: Without a credential nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "id": "{authority}", "attributes": { "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When I send PATCH "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 401
