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

  const event = eventResult.rows[0]
  ;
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

export const eventService = { createEvent, getAllEvents, getSingleEvent };
