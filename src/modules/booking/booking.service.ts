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

export const bookingService = { bookEvent };
