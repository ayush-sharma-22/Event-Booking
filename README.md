# Ticket Booking System

A full-stack event ticket booking app built for the Incubyte TDD kata. Users register, browse and search upcoming events, book tickets and cancel bookings. Admins manage events and seats.

## Features

- Register and log in with JWT authentication; admin-only endpoints
- Events: add, update, delete (admin), list upcoming, search by name, venue, category, date range and price range
- Booking with a ticket count, atomic seat decrement (no overselling), price snapshot at booking time
- Cancellation: owner only, before the event starts, once only, seats returned
- Admin: add, edit and delete events, add seats
- Responsive green and white UI: dashboard, browse and filter, My Bookings, admin panel

## Tech stack

| Part | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express 5, Prisma, PostgreSQL |
| Auth | JWT, bcrypt |
| Backend tests | Jest, Supertest |
| Frontend | React (Vite), Tailwind CSS, React Router |

## Run locally

Requirements: Node 22, Docker Desktop.

```bash
# 1. Database (PostgreSQL on port 5433)
docker compose up -d
docker compose exec db createdb -U postgres event_booking_test

# 2. Backend
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
npx prisma migrate dev
npm run seed                # demo users and events
npm run dev                 # http://localhost:3000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

To run the tests, create a `.env.test` with the test database URL, then:

```bash
cd backend
npm run db:test
npm test
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | admin123 |
| User | user@example.com | user123 |

## API

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/events, /api/events/search | Logged in |
| POST | /api/events | Admin |
| PUT, DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/add-seats | Admin |
| POST | /api/events/:id/book | Logged in |
| GET | /api/bookings/me | Logged in |
| POST | /api/bookings/:id/cancel | Booking owner |

## Test-driven development

The backend was built red, green, refactor. See the commit history: `test(red)` commits add failing tests, `feat(green)` commits make them pass, and a `refactor` commit cleans up without changing behavior.

## Test report

57 backend tests across 8 suites, all passing. Full output is in [backend/test-report.txt](backend/test-report.txt). Coverage: statements 90.78%, branches 84.45%, functions 100%, lines 95.4%.

To run the tests, create the test environment file, then run the suite:

```bash
cd backend
cp .env.test.example .env.test   # on Windows: copy .env.test.example .env.test
npm run db:test
npm test
```

## Screenshots

![Login](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)
![Browse events](docs/screenshots/events.png)
![Booking dialog](docs/screenshots/booking-dialog.png)
![My bookings](docs/screenshots/my-bookings.png)
![Admin panel](docs/screenshots/admin.png)
![Mobile](docs/screenshots/mobile.png)

## My AI Usage

**Tool:** Claude (Anthropic). Every session is linked, unedited, in [prompts/chat-links.md](prompts/chat-links.md) as public share links.

**How I used it**
- Choosing the stack: I compared options and picked Express with TypeScript, PostgreSQL and a layered structure.
- TDD: Claude drafted the failing tests first; I ran them, confirmed the red, and committed. Claude then drafted the implementations, and I ran the suite until it was green and committed.
- Debugging: Windows and PowerShell issues, TypeScript 6 config, Prisma schema errors, Docker port conflicts with a local Postgres, and a missing import.
- Frontend: Claude generated the React pages and Tailwind styling from reference screenshots, and I reviewed and tested them in the browser.
- Every AI-assisted commit carries a `Co-authored-by` trailer.

**My decisions:** the stack, a minimal scope, the green and white theme, and keeping seats as a simple counter, as the spec describes.

**Reflection:** While building this project i got the idea how important and usefull TDD method is. Claude helped me in every step and we both worked well to build this whole project. Before this project i never knew about TDD and how important is to do test before do its implementation.

While building this, Claude helped me to generate, extract and explained me the codes that are used to build this project. In every step before commiting any changes i checked and tested the changes thoroughly and in times of error i sometimes myself fixed those bugs and errors.

