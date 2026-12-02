# EventHive Backend

EventHive is a REST API for event management and ticket booking. It is built with Node.js, Express, TypeScript, and PostgreSQL.

## Live Links

- Live API: [live URL](https://event-hive-backend-a2.vercel.app)
- Interview video: [interview video](https://drive.google.com/drive/folders/1a7nwTqjV0ZCwzTH_RKA0OcWOGA1ZatwN?usp=sharing)

## Features

- User signup and login
- JWT authentication
- Organizer role for creating and managing events
- Attendee role for booking and canceling tickets
- Automatic seat availability updates
- PostgreSQL database table setup

## Setup

```bash
git clone https://github.com/rakibhassannayem/event-hive-backend.git
cd event-hive-backend
npm install
```

Create a `.env` file using `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/event_hive
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

Start the server:

```bash
npm run dev
```

The server runs at `http://localhost:5000`.
For production, run `npm run build` and then `npm start`.

The API allows CORS requests from `http://localhost:3000`.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `DATABASE_URL` | PostgreSQL connection URL |
| `JWT_SECRET` | Secret key for JWT tokens |
| `JWT_EXPIRES_IN` | JWT expiry time |

## Authentication

Protected routes require a JWT token in the request header:

```http
Authorization: Bearer YOUR_TOKEN
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication

#### Register

```http
POST /auth/signup
```

Body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "123456",
  "role": "attendee"
}
```

`role` can be `attendee` or `organizer`. It defaults to `attendee`.

#### Login

```http
POST /auth/login
```

Body:

```json
{
  "email": "jane@example.com",
  "password": "123456"
}
```

The login response includes a JWT token.

### Events

#### Create Event

```http
POST /events
```

Requires an organizer JWT.

```json
{
  "title": "Web Development Conference",
  "description": "A conference for web developers.",
  "category": "Technology",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 150,
  "price": 49.99
}
```

#### Get All Events

```http
GET /events
```

#### Get Event

```http
GET /events/:id
```

#### Update Event

```http
PATCH /events/:id
```

Requires an organizer JWT. The organizer must own the event.

```json
{
  "title": "Updated Event Title",
  "total_seats": 200,
  "price": 59.99
}
```

#### Delete Event

```http
DELETE /events/:id
```

Requires an organizer JWT. The organizer must own the event. Events with confirmed bookings cannot be deleted.

### Bookings

#### Book Tickets

```http
POST /bookings
```

Requires a JWT.

```json
{
  "event_id": 10,
  "tickets_booked": 2
}
```

#### Get My Bookings

```http
GET /bookings
```

Requires a JWT.

#### Cancel Booking

```http
PATCH /bookings/:id/cancel
```

Requires a JWT. Organizers can book events, except their own. Passed or sold-out events cannot be booked. Canceling restores the canceled seats to the event and is not allowed after the event has passed.

## Project Structure

```text
src/
  modules/
    auth/
    event/
    booking/
  middleware/
  config/
  utils/
```
