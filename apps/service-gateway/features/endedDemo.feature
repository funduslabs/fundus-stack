Feature: The address of an ended demo says that the demo has ended
  The platform names a demo that has ended in its answer to the gateway's
  lookup of the address (`endedDemo`). A browser then gets a page in the
  language of the demo, with the day until which the data is kept and a link
  for questions when the platform names them. A suspended customer, an answer
  of a platform that knows no ended demo and one the gateway cannot read keep
  the page of a suspended tenant. The stub platform has all of them below
  `shut.test`.

  Background:
    Given a gateway in front of a stub platform

  @smoke
  Scenario: The page in English
    Given the request header "Host" is "english.shut.test"
    When I send GET "/some/page" through that gateway
    Then the response status is 403
    And the response header "content-type" is "text/html; charset=utf-8"
    And the response header "cache-control" is "no-store"
    And the response header "x-content-type-options" is "nosniff"
    And the page in "en" reads:
      """
      This demo has ended
      Thank you for trying it out. Nobody can sign in here any more.
      We keep its data until 24 January 2099.
      Do you have questions, or would you like to carry on? Talk to us
      """
    And the page links "https://example.com/contact?a=1&amp;b=&#39;&quot;&lt;i&gt;"
    And the policy of the page allows its one style and nothing else

  Scenario: The page in German
    Given the request header "Host" is "german.shut.test"
    When I send GET "/" through that gateway
    Then the response status is 403
    And the page in "de" reads:
      """
      Diese Demo ist beendet
      Vielen Dank, dass Sie sie ausprobiert haben. Hier kann sich niemand mehr anmelden.
      Wir bewahren die Daten bis zum 24. Januar 2099 auf.
      Haben Sie Fragen oder möchten Sie weitermachen? Sprechen Sie mit uns
      """
    And the page links "mailto:demos@example.com"
    And the policy of the page allows its one style and nothing else

  Scenario: Without a day, without an address and without both the page leaves them out
    Given the request header "Host" is "dateless.shut.test"
    When I send GET "/" through that gateway
    Then the page in "en" reads:
      """
      This demo has ended
      Thank you for trying it out. Nobody can sign in here any more.
      Do you have questions, or would you like to carry on? Talk to us
      """
    Given the request header "Host" is "contactless.shut.test"
    When I send GET "/" through that gateway
    Then the page in "en" reads:
      """
      This demo has ended
      Thank you for trying it out. Nobody can sign in here any more.
      We keep its data until 24 January 2099.
      """
    And the page has no link
    Given the request header "Host" is "bare.shut.test"
    When I send GET "/" through that gateway
    Then the page in "de" reads:
      """
      Diese Demo ist beendet
      Vielen Dank, dass Sie sie ausprobiert haben. Hier kann sich niemand mehr anmelden.
      """
    And the page has no link

  Scenario: The API answers with the error, HEAD without the page
    Given the request header "Host" is "english.shut.test"
    When I send GET "/api/platform/v1/organization" through that gateway
    Then the response status is 403
    And the response is the error "tenant_suspended"
    Given the request header "Host" is "english.shut.test"
    When I send HEAD "/" through that gateway
    Then the response status is 403
    And the response header "content-type" is "text/html; charset=utf-8"
    And the response has no body
    Given the request header "Host" is "english.shut.test"
    When I send GET "/_modules/notes/remoteEntry.js" through that gateway
    Then the response status is 403
    And the page in "en" reads:
      """
      This demo has ended
      Thank you for trying it out. Nobody can sign in here any more.
      We keep its data until 24 January 2099.
      Do you have questions, or would you like to carry on? Talk to us
      """
    And the stub platform received no request

  Scenario: While a demo is being deleted people get the page and its services still reach the platform
    Given the request header "Host" is "deleting.shut.test"
    When I send GET "/" through that gateway
    Then the response status is 403
    And the page in "en" reads:
      """
      This demo has ended
      Thank you for trying it out. Nobody can sign in here any more.
      Do you have questions, or would you like to carry on? Talk to us
      """
    Given the request header "Host" is "deleting.shut.test"
    When I send GET "/.well-known/oauth-authorization-server" through that gateway
    Then the response status is 200
    And the stub platform received the header "host" as "deleting.shut.test"

  Scenario Outline: The page of a suspended tenant stays as it is (<tenant>)
    Given the request header "Host" is "<tenant>.shut.test"
    When I send GET "/" through that gateway
    Then the response status is 403
    And the page in "en" reads:
      """
      This organisation is suspended
      Nobody can sign in here at the moment. Please contact us to have it reactivated.
      """
    And the page has no style, runs and loads nothing

    Examples:
      | tenant   |
      | customer |
      | unknown  |
