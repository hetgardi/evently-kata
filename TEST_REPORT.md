# Evently — Backend Test Report

## 1. Test Environment

| Item | Details |
|---|---|
| Test framework | Vitest |
| Report scope | Backend service and validation unit tests |
| Test files executed | 3 |
| Test command | `npx vitest run <test-file>` |
| Database driver warning | PostgreSQL SSL-mode deprecation/security warning was printed during the event and booking test runs |

This report records the console output supplied for the three test files. The files were executed individually, not as one combined full-suite run.

## 2. Overall Results

<details>
<summary>Result summary: 82 passed, 1 failed</summary>

| Metric | Result |
|---|---:|
| Total tests executed | 83 |
| Passed | 82 |
| Failed | 1 |
| Passing rate | 98.80% |
| Test files passed | 2 |
| Test files with a failure | 1 |

</details>

**Overall status: One test is currently failing due to a timeout.** The test suite must not be described as fully passing until this is resolved and the tests are rerun.

## 3. Results by Test File

| Test file | Passed | Failed | Total | Duration |
|---|---:|---:|---:|---:|
| `auth.service.test.ts` | 24 | 0 | 24 | 3.01 s |
| `event.service.test.ts` | 38 | 1 | 39 | 6.56 s |
| `booking.service.test.ts` | 20 | 0 | 20 | 1.44 s |
| **Total** | **82** | **1** | **83** | Individually executed |

## 4. Authentication Tests

**File:** `src/test/auth.service.test.ts`

<details>
<summary>24 tests passed — Authentication and validation</summary>

### AuthService — 15 tests

#### register() — 4 tests
- Registers a new user successfully.
- Hashes the password before storing the user.
- Rejects registration when the email already exists.
- Saves the refresh token after successful registration.

#### login() — 3 tests
- Authenticates a user with valid credentials.
- Rejects login when the email does not exist.
- Rejects login when the password is incorrect.

#### refreshToken() — 7 tests
- Generates new tokens using a valid refresh token.
- Rejects an invalid refresh token.
- Rejects an access token used as a refresh token.
- Rejects the request when the user does not exist.
- Rejects the request when the user has no active refresh session.
- Rejects a revoked or mismatched refresh token.
- Rejects an expired refresh session.

#### logout() — 1 test
- Clears the stored refresh token.

### Auth Validation — 9 tests

#### registerSchema — 6 tests
- Accepts valid registration data.
- Rejects an invalid email address.
- Rejects a missing name.
- Rejects a name shorter than two characters.
- Rejects a password shorter than eight characters.
- Rejects a password exceeding 72 characters.

#### loginSchema — 2 tests
- Accepts valid login data.
- Rejects an empty password.

#### refreshTokenSchema — 1 test
- Rejects a missing refresh token.

</details>

**Result:** 24/24 passed.

## 5. Event Tests

**File:** `src/test/event.service.test.ts`

### EventService — 18 tests

| Method | Tests | Result |
|---|---:|---|
| `create()` | 5 | All passed |
| `findAll()` | 1 | Passed |
| `findById()` | 2 | All passed |
| `search()` | 1 | Passed |
| `update()` | 5 | 4 passed, 1 timed out |
| `delete()` | 2 | All passed |
| `addSeats()` | 2 | All passed |

### Event Validation — 21 tests

All 21 validation tests passed.

#### createEventSchema — 7 tests
- Accepts valid event data.
- Transforms event code to uppercase.
- Rejects an invalid event category.
- Rejects zero or negative ticket prices.
- Rejects negative available seats.
- Rejects fractional seat counts.
- Rejects an invalid start date.

#### updateEventSchema — 2 tests
- Accepts a partial event update.
- Rejects an empty update object.

#### searchEventsSchema — 5 tests
- Accepts valid search filters.
- Applies default pagination values.
- Rejects an invalid date range.
- Rejects a minimum price greater than the maximum price.
- Rejects a page size greater than 100.

#### addSeatsSchema — 3 tests
- Accepts a positive whole number of seats.
- Rejects zero or negative seats.
- Rejects fractional seat additions.

#### eventIdSchema — 2 tests
- Accepts a valid UUID.
- Rejects an invalid UUID.

#### eventListSchema — 2 tests
- Applies default pagination values.
- Rejects zero or negative pagination values.

### Failed test investigation

**Test:** `should normalize event code when updating`

**Location:** `src/test/event.service.test.ts:225`

**Failure:**
```text
TestTimeoutError: Test timed out in 5000ms.
```

The test exceeded Vitest's default 5-second timeout (reported at approximately 5,021 ms). The other 38 tests in this file passed.


## 6. Booking Tests

**File:** `src/test/booking.service.test.ts`

<details>
<summary>20 tests passed — Booking and validation</summary>

### BookingService — 12 tests

#### create() — 4 tests
- Creates a booking successfully.
- Throws `NotFoundException` when the event does not exist.
- Rejects booking when the event has already started.
- Rejects booking when insufficient seats are available.

#### findMyBookings() — 2 tests
- Returns bookings belonging to the requested user.
- Returns an empty array when the user has no bookings.

#### cancel() — 6 tests
- Cancels a booking successfully.
- Throws `NotFoundException` when the booking does not exist.
- Throws `NotFoundException` when the associated event does not exist.
- Prevents users from cancelling another user's booking.
- Rejects cancellation of an already cancelled booking.
- Rejects cancellation after the event has started.

### Booking Validation — 8 tests

#### createBookingSchema — 6 tests
- Accepts a valid positive ticket count.
- Coerces a numeric string into a number.
- Rejects zero tickets.
- Rejects negative ticket counts.
- Rejects fractional ticket counts.
- Rejects a missing ticket count.

#### bookingIdSchema — 2 tests
- Accepts a valid UUID.
- Rejects an invalid booking ID.

</details>

**Result:** 20/20 passed.

## 7. Test Coverage Areas

The supplied test cases exercise the following areas:

- Authentication: registration, password hashing, login, refresh-token validation, session revocation, and logout.
- Input validation: required fields, email format, password constraints, UUIDs, pagination, dates, prices, categories, and integer quantities.
- Event management: creation, unique event codes, date validation, retrieval, search, updates, soft deletion, and seat additions.
- Booking management: booking creation, missing events, past events, insufficient seats, user-specific booking retrieval, ownership checks, and cancellation rules.

**Code coverage percentages are not included** because no Vitest coverage report was supplied. Test pass rate and code coverage are different metrics.

## 8. Runtime Warning

The event and booking test runs printed a PostgreSQL SSL configuration warning from `pg-connection-string`. The warning explains that SSL modes such as `prefer`, `require`, and `verify-ca` currently behave as aliases for `verify-full`, and that behavior is expected to change in a future major version.

This warning is separate from the reported event test timeout. Review the PostgreSQL connection configuration and select an explicit SSL mode appropriate for the deployment environment.

## 9. Final Status and Next Action

| Area | Status |
|---|---|
| Authentication | All supplied tests passed |
| Event management | One test timed out |
| Booking management | All supplied tests passed |
| Overall supplied results | 82 passed / 1 failed |

