# EventHive API

Backend REST API for an event and ticket booking platform. Organizers create and manage events, and users book tickets with automatic seat validation and price calculation.

## Links

- **Live API:** `https://eventhive-api-ivory.vercel.app/`
- **GitHub Repository:** `https://github.com/rimond12/eventHibe-api`
- **Interview Video:** `https://drive.google.com/drive/folders/1V_UXpbcQEFcYh4U3qWWcfd8wYMRahhy5?usp=sharing`

## Features

- JWT authentication with bcrypt password hashing
- Role-based access control (`attendee`, `organizer`)
- Event create, read, update, delete, and search
- Ticket booking and cancellation with seat inventory
- Raw parameterized SQL queries (no ORM)
- Centralized error handling

## Tech Stack

Node.js, TypeScript (strict mode), Express 5, PostgreSQL (NeonDB) with `pg`, `bcrypt`, `jsonwebtoken`, `tsup`, Vercel.

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
├── middleware/
├── utils/
└── modules/
    ├── auth/
    ├── event/
    └── booking/
```

## Getting Started

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd eventhive-api
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
PORT=5000
```

## Database

| Table | Columns |
| :--- | :--- |
| `users` | id, name, email, password, role, created_at, updated_at |
| `events` | id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at |
| `bookings` | id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at |

## API Documentation

Base path: `/api/v1`

Protected routes need the header `Authorization: Bearer <token>` (or `Authorization: <token>`).

| # | Method | Endpoint | Access | Success |
| :-- | :--- | :--- | :--- | :--- |
| 1 | POST | `/auth/signup` | Public | 201 |
| 2 | POST | `/auth/login` | Public | 200 |
| 3 | POST | `/events` | Organizer | 201 |
| 4 | GET | `/events?search=` | Public | 200 |
| 5 | GET | `/events/:id` | Public | 200 |
| 6 | PATCH | `/events/:id` | Event owner | 200 |
| 7 | DELETE | `/events/:id` | Event owner | 200 |
| 8 | POST | `/bookings` | Authenticated | 201 |
| 9 | GET | `/bookings` | Authenticated | 200 |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner | 200 |

### Response Format

Success:

```json
{ "success": true, "message": "Operation description", "data": {} }
```

Error (`errors` is optional for business-rule failures):

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

### 1. Register

`POST /api/v1/auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional (`attendee` by default). Returns the user without the password.

Errors: `400`, `409`

### 2. Login

`POST /api/v1/auth/login`

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

Returns `data.token` and `data.user` (`id`, `name`, `email`, `role`).

Errors: `400`, `401`

### 3. Create Event

`POST /api/v1/events`

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2027-03-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`available_seats` starts equal to `total_seats`.

Errors: `400`, `401`, `403`

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`

Case-insensitive search on title and description. Newest first.

### 5. Get Single Event

`GET /api/v1/events/:id`

Returns the event with an `organizer` object (`id`, `name`, `email`).

Errors: `400`, `404`

### 6. Update Event

`PATCH /api/v1/events/:id`

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

Send at least one of: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. `total_seats` cannot be lower than tickets already sold.

Errors: `400`, `401`, `403`, `404`

### 7. Delete Event

`DELETE /api/v1/events/:id`

Blocked while the event has confirmed bookings. Returns `data: null`.

Errors: `400`, `401`, `403`, `404`

### 8. Book Tickets

`POST /api/v1/bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

Organizers cannot book their own events. Past events and insufficient seats are rejected.

Errors: `400`, `401`, `403`, `404`

### 9. Get My Bookings

`GET /api/v1/bookings`

Returns the logged-in user's bookings, newest first, each with an `event` object (`id`, `title`, `date`, `location`).

Errors: `401`

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel`

Sets the status to `cancelled` and restores the seats. Not allowed after the event has started.

Errors: `400`, `401`, `403`, `404`, `409`