Feature: Metrics and log entries of the mail queue
  The operator sees late and lost mails before users complain. The platform
  counts every mail that leaves the queue by its kind and outcome
  (`fundus_platform_mail_outcomes_total`: handed over, refused, expired or
  unreadable), every attempt that failed and is repeated
  (`fundus_platform_mail_attempt_failures_total`, by the status of the mail
  service), and the time from the queue to the hand-over
  (`fundus_platform_mail_handover_duration`). Two gauges show the
  queue: the waiting mails (`fundus_platform_mail_queue_size`) and the age
  of the oldest (`fundus_platform_mail_queue_oldest_age`), the lag
  the alert watches, which falls back to zero once the queue is empty. A
  mail refused or expired is logged as an error with its id and kind, never
  with its recipient. Here the mail service is the scenario's stand-in at
  the webhook receiver.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A mail handed over is counted with the time it waited
    Given I remember the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=handed_over" as "handedOver"
    And I remember the installation's Prometheus metric "fundus_platform_mail_handover_duration_count" with the labels "kind=sign-in-code" as "handovers"
    And the stand-in mail service answers 202
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=handed_over" soon grows by at least 1 since "handedOver"
    And the installation's Prometheus metric "fundus_platform_mail_handover_duration_count" with the labels "kind=sign-in-code" soon grows by at least 1 since "handovers"

  Scenario: A mail the mail service refuses is counted and logged by its id and kind
    Given I remember the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=refused" as "refused"
    And the stand-in mail service answers 422
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=refused" soon grows by 1 since "refused"
    And a platform logs "mail refused by the mail service" at the level "error" with the id of the mail "mailId" and the kind "sign-in-code"

  Scenario: A mail service that is down raises the lag, which falls back to zero once the queue is empty
    Given I remember the installation's Prometheus metric "fundus_platform_mail_attempt_failures_total" with the labels "kind=sign-in-code,error_type=503" as "failed"
    And the stand-in mail service answers 503
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the Prometheus metric "fundus_platform_mail_queue_size" with the labels "kind=sign-in-code" soon is at least 1
    And the Prometheus metric "fundus_platform_mail_queue_oldest_age" with the labels "kind=sign-in-code" soon is at least 3
    And the installation's Prometheus metric "fundus_platform_mail_attempt_failures_total" with the labels "kind=sign-in-code,error_type=503" soon grows by at least 2 since "failed"
    When the stand-in mail service answers 202
    Then the stand-in mail service takes that mail
    And the Prometheus metric "fundus_platform_mail_queue_size" with the labels "kind=sign-in-code" soon is 0
    And the Prometheus metric "fundus_platform_mail_queue_oldest_age" with the labels "kind=sign-in-code" soon is 0

  @replica
  Scenario: An expired mail is counted and logged by its id and kind
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the durations:
      | signInCode | 3s |
    And I remember the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=expired" as "expired"
    And the stand-in mail service answers 503
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the installation's Prometheus metric "fundus_platform_mail_outcomes_total" with the labels "kind=sign-in-code,outcome=expired" soon grows by 1 since "expired"
    And a platform logs "mail expired" at the level "error" with the id of the mail "mailId" and the kind "sign-in-code"
