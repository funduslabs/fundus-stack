Feature: A background job that one replica runs at a time
  The refresh of the products talks to the products and to SpiceDB, so it
  holds its lock with a connection instead of a transaction, and does all its
  database work with that one connection (`withJobLock`).

  Scenario: Two jobs with the same lock run one after the other, without an open transaction
    When two jobs with the same lock start at once and each waits 500 milliseconds outside a transaction
    Then the jobs ran one after the other
    And neither had a transaction open while it waited
    And each did its work with the connection that held the lock

  Scenario: The lock excludes a replica that still holds it with a transaction
    Given a transaction holds the lock of the job
    When the job starts
    Then the job does not run until that transaction ends

  Scenario: A job that loses its connection writes nothing more, and the next one runs
    When the connection of a running job is ended by the server
    Then the job fails at its next query
    And another job with the same lock runs
