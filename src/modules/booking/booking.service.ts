import { pool } from "../../config/db";
import { IBooking } from "./booking.interface";

const bookEvent = async (attendeeId: number, payload: IBooking) => {
  const { event_id, tickets_booked } = payload;

  const eventResult = await pool.query(
    `
      SELECT * FROM events WHERE id = $1
    `,
    [event_id],
  );

  const event = eventResult.rows[0];

  if (!event) {
    throw new Error("404 Not Found");
  }

  if (event.organizer_id === attendeeId) {
    throw new Error("403 Forbidden: Organizers cannot book their own events");
  }

  if (new Date(event.date) < new Date()) {
    throw new Error(
      "400 Bad Request: Cannot book tickets for an event that has already passed",
    );
  }

  if (event.available_seats < tickets_booked) {
    throw new Error("400 Bad Request: Insufficient seats available");
  }

  const totalPrice = event.price * tickets_booked;

  await pool.query(
    `
      UPDATE events SET
        available_seats = available_seats - $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `,
    [tickets_booked, event_id],
  );

  const result = await pool.query(
    `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price
      ) VALUES ($1, $2, $3, $4) RETURNING *
    `,
    [event_id, attendeeId, tickets_booked, totalPrice],
  );

  return result.rows[0];
};

const getUserBookings = async (userId: number) => {
  const bookingResult = await pool.query(
    `
      SELECT * FROM bookings
      WHERE attendee_id = $1
      ORDER BY created_at DESC
    `,
    [userId],
  );

  const bookings = bookingResult.rows;

  if (!bookings) {
    return [];
  }

  const bookingsWithEvent = await Promise.all(
    bookings.map(async (booking) => {
      const eventResult = await pool.query(
        `
      SELECT id, title, date, location FROM events
      WHERE id = $1
    `,
        [booking.event_id],
      );
      const event = eventResult.rows[0];

      return {
        id: booking.id,
        event: event,
        tickets_booked: booking.tickets_booked,
        total_price: booking.total_price,
        status: booking.status,
        created_at: booking.created_at,
      };
    }),
  );

  return bookingsWithEvent;
};

const cancelBooking = async (id: number, userId: number) => {
  const bookingResult = await pool.query(
    `
      SELECT * FROM bookings
      WHERE id = $1
    `,
    [id],
  );

  const booking = bookingResult.rows[0];

  if (!booking) {
    throw new Error("404 Not Found: Booking Not Found");
  }

  if (booking.attendee_id !== userId) {
    throw new Error("403 Forbidden: You cannot cancel other's bookings");
  }

  if (booking.status === "cancelled") {
    throw new Error("409 Conflict: This booking is already cancelled");
  }

  const eventResult = await pool.query(
    `
      SELECT * FROM events WHERE id = $1
    `,
    [booking.event_id],
  );

  const event = eventResult.rows[0];

  if (new Date(event.date) < new Date()) {
    throw new Error(
      "400 Bad Request: a booking cannot be cancelled after the event has started",
    );
  }

  const updatedBookingResult = await pool.query(
    `
      UPDATE bookings
      SET status = 'cancelled',
      updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 RETURNING *
    `,
    [booking.id],
  );

  await pool.query(
    `
      UPDATE events SET
      available_seats = available_seats + $1,
      updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `,
    [booking.tickets_booked, booking.event_id],
  );

  return updatedBookingResult.rows[0];
};

export const bookingService = { bookEvent, getUserBookings, cancelBooking };
