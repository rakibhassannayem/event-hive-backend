import { pool } from "../../config/db";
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
    `,
  );

  return result.rows;
};

const getSingleEvent = async (id: number) => {
  const eventResult = await pool.query(
    `
      SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  const event = eventResult.rows[0];
  if (!event) {
    throw new Error("Event not found.");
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

const updateEvent = async (id: number, payload: Partial<IEvent>) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($6, available_seats),
        price = COALESCE($7, price),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $8 RETURNING *  
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );

  if (result.rowCount === 0) {
    throw new Error("Event not found");
  }

  return result.rows;
};

const deleteEvent = async (id: number) => {
  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (result.rowCount === 0) {
    throw new Error("Event not found");
  }

  return null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
