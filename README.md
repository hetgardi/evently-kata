# Evently — Event Ticket Booking System

Evently is a full-stack event ticket booking application built as part of the Incubyte TDD Kata. It allows users to discover upcoming events, search and filter events, book tickets, and manage their bookings. Administrators can create and manage events and update available seat counts.

## Features

### Authentication and authorization

- User registration and login.
- JWT-based authentication with access and refresh tokens.
- Refresh-token validation and session revocation on logout.
- Role-based authorization for administrator operations.
- Password hashing before persistence.

### Event management

- Browse upcoming events with pagination.
- Search events using supported filters such as name, venue, category, date range, and price range.
- Create, update, and soft-delete events (administrator only).
- Enforce unique event codes.
- Normalize event codes by trimming whitespace and converting them to uppercase.
- Add seats to an existing event (administrator only).

### Ticket bookings

- Book one or more tickets for an upcoming event.
- Validate ticket quantities and available seats.
- Prevent bookings after an event has started.
- View the authenticated user's bookings.
- Cancel a booking only when the authenticated user owns it and the event has not started.
- Restore seats when a booking is successfully cancelled.
- Prevent repeated cancellation.

## Technology Stack

| Layer          | Technologies                         |
| -------------- | ------------------------------------ |
| Frontend       | React, TypeScript, Vite              |
| UI             | Tailwind CSS, reusable UI components |
| Backend        | Node.js, Express, TypeScript         |
| Database       | PostgreSQL                           |
| Data access    | Prisma 8 PostgreSQL runtime/contract |
| Authentication | JWT, bcryptjs                        |
| Validation     | Zod                                  |
| Data fetching  | TanStack Query, Axios                |
| Testing        | Vitest                               |

> The commands below assume the repository contains `server/` and `client/` directories with their respective `package.json` files. Use the scripts defined in those files if their names differ.

## Project Structure

```text
evently/
├── client/
│   └── src/
│       ├── api/              # API clients
│       ├── app/              # Application providers
│       ├── components/       # Auth, event, booking and layout components
│       ├── contexts/         # Authentication context
│       ├── hooks/            # Application hooks
│       ├── pages/            # Application pages
│       ├── routes/           # Frontend route configuration
│       └── types/            # Frontend TypeScript types
│
├── server/
│   └── src/
│       ├── common/           # Shared helpers, constants and interfaces
│       ├── config/           # Environment configuration
│       ├── database/         # PostgreSQL connection and Prisma contract
│       ├── middlewares/      # Authentication, authorization, validation, errors
│       ├── modules/
│       │   ├── auth/
│       │   ├── event/
│       │   └── booking/
│       ├── routes/           # API route composition
│       ├── test/             # Vitest test files
│       ├── app.ts            # Express application factory
│       └── server.ts         # Server bootstrap
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm.
- PostgreSQL.
- Git.

### 1. Clone the repository

```bash
git clone <YOUR_PUBLIC_REPOSITORY_URL>
cd <YOUR_REPOSITORY_DIRECTORY>
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory. Configure at least the following values:

```env
NODE_ENV=development
PORT=3000
SITE_URL=http://localhost:5173

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME"

JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="1d"
JWT_REFRESH_SECRET="replace-with-another-long-random-secret"
JWT_REFRESH_EXPIRES_IN="7d"
```

Create the PostgreSQL database and ensure `DATABASE_URL` points to it. Apply the database setup or migrations using the database commands provided by the project. Do not commit real credentials or production secrets.

Start the backend using the development script configured in `server/package.json` (commonly):

```bash
npm run dev
```

The backend is configured to listen on port `3000` by default. Its API is mounted under:

```text
http://localhost:3000/api/v1
```

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
```

Configure the frontend API base URL if the project uses an environment variable. During local development, the backend API is available at `http://localhost:3000/api/v1`.

Start the Vite development server using the script configured in `client/package.json`:

```bash
npm run dev
```

Vite commonly serves the frontend at:

```text
http://localhost:5173
```

## API Overview

The backend API is mounted at `/api/v1`.

| Method | Endpoint                | Purpose                          | Access        |
| ------ | ----------------------- | -------------------------------- | ------------- |
| POST   | `/auth/register`        | Register a user                  | Public        |
| POST   | `/auth/login`           | Authenticate a user              | Public        |
| POST   | `/auth/refresh`         | Refresh authentication tokens    | Refresh token |
| POST   | `/auth/logout`          | End the current refresh session  | Authenticated |
| GET    | `/events`               | List upcoming events             | Authenticated |
| GET    | `/events/search`        | Search and filter events         | Authenticated |
| GET    | `/events/:id`           | Retrieve an event                | Authenticated |
| POST   | `/events`               | Create an event                  | Admin         |
| PUT    | `/events/:id`           | Update an event                  | Admin         |
| DELETE | `/events/:id`           | Soft-delete an event             | Admin         |
| POST   | `/events/:id/add-seats` | Add seats to an event            | Admin         |
| POST   | `/events/:id/book`      | Book event tickets               | Authenticated |
| GET    | `/bookings/me`          | View the current user's bookings | Authenticated |
| POST   | `/bookings/:id/cancel`  | Cancel an owned booking          | Authenticated |

All routes are prefixed with `/api/v1`. Protected endpoints require the access token in the `Authorization: Bearer <token>` header.

## Business Rules

- Event codes are unique. Codes are trimmed and normalized to uppercase.
- Events cannot be created or updated with a start date/time in the past.
- Ticket quantities must be positive whole numbers.
- A booking cannot exceed the event's available seats.
- A booking cannot be made after its event has started.
- The booking stores the total price calculated using the event price at booking time.
- Only the owner of a booking can cancel it.
- Cancellation is allowed only before the event starts and cannot be performed twice.
- A successful cancellation restores the booked seats.
- Event creation, update, deletion, and seat additions are restricted to administrators.

## Running Tests

Backend unit tests are written with Vitest.

Run the complete backend test suite from the `server/` directory:

```bash
npx vitest run
```

Run an individual test file:

```bash
npx vitest run src/test/auth.service.test.ts
npx vitest run src/test/event.service.test.ts
npx vitest run src/test/booking.service.test.ts
```

For watch mode:

```bash
npx vitest
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the test results available at the time of writing. The report distinguishes passing tests from the event-service test that timed out; it does not claim a fully passing suite.


## Screenshots

### 1. Home Page
![Evently Home Page](./public/home_page.png)

### 2. Events Listing & Search
![Events Page](./public/event_page.png)

### 3. Event Details & Booking
![Event Details Page](./public/eventShow_page.png)

### 4. Authentication
![Login Page](./public/login_page.png)

### 5. My Bookings
![My Bookings Page](./public/mybooking.png)

### 6. Admin Dashboard
![Admin Dashboard](./public/admin.png)


## My AI Usage

The Incubyte assessment asks candidates to disclose AI assistance and preserve the relevant chat history in a `prompts/` directory.

- **ChatGPT:** Used as an AI assistant during the assessment workflow. Record the specific tasks for which it was used here (for example, discussing edge cases, reviewing test scenarios, debugging, or improving documentation) and retain the corresponding original chat export in `prompts/`.
- **Other tools:** Add every other AI tool actually used and describe its contribution. Remove tools that were not used.
