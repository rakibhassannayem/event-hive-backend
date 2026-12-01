import { pool } from "../../config/db";
import { createError } from "../../utils/createError";
import { IEvent } from "./event.interface";

const createEvent = async (payload: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const available_seats = total_seats;

  const result = await pool.query(
    `
    INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEvents = async () => {
  const result = await pool.query(
    `
    SELECT * FROM events
    ORDER BY created_at DESC
    `,
  );

  return result.rows;
};

const getSingleEvent = async (id: number) => {
  if (!id) {
    throw createError(400, "invalid id");
  }

  const eventResult = await pool.query(
    `
      SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  const event = eventResult.rows[0];

  if (!event) {
    throw createError(404, "event not found");
  }

  const userResult = await pool.query(
    `
    SELECT id, name, email FROM users WHERE id = $1
    `,
    [event.organizer_id],
  );

  const organizer = userResult.rows[0];

  return { ...event, organizer };
};

const updateEvent = async (
  userId: number,
  id: number,
  payload: Partial<IEvent>,
) => {
  const eventResult = await pool.query(
    `
      SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (eventResult.rowCount === 0) {
    throw createError(404, "event not found");
  }

  if (eventResult.rows[0].organizer_id !== userId) {
    throw createError(403, "not the owner");
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (!payload || Object.keys(payload).length === 0) {
    throw createError(400, "empty body");
  }

  let availableSeats: number | null = null;

  if (total_seats !== undefined) {
    const soldResult = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );
    const sold = Number(soldResult.rows[0].sold);

    if (total_seats < sold) {
      throw createError(400, "total seats cannot be less than tickets sold");
    }

    availableSeats = total_seats - sold;
  }

  const result = await pool.query(
    `
      UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $9 RETURNING *  
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      availableSeats ?? null,
      price ?? null,
      id,
    ],
  );

  return result.rows[0];
};

const deleteEvent = async (userId: number, id: number) => {
  const eventResult = await pool.query(
    `
      SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  const event = eventResult.rows[0];

  if (!event) {
    throw createError(404, "event not found");
  }

  if (event.organizer_id !== userId) {
    throw createError(403, "not the owner");
  }

  const bookingResult = await pool.query(
    `SELECT * FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'
   `,
    [id],
  );

  if (bookingResult.rows[0]) {
    throw createError(400, "event has confirmed bookings");
  }

  await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
    `,
    [id],
  );

  return null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
