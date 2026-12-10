import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type {
  ICreateEventPayload,
  IUpdateEventPayload,
} from "./event.interface";

const createEventIntoDB = async (
  payload: ICreateEventPayload,
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  if (!title || !description || !category || !location || !date) {
    throw new AppError(400, "All required fields must be provided");
  }

  if (typeof total_seats !== "number" || total_seats <= 0) {
    throw new AppError(400, "total_seats must be greater than 0");
  }

  if (typeof price !== "number" || price < 0) {
    throw new AppError(400, "price must be 0 or greater");
  }
  if (Number.isNaN(Date.parse(date))) {
    throw new AppError(400, "Invalid event date");
  }

  const available_seats = total_seats;

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizerId,
    ],
  );

  return result;
};

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getSingleEventFromDB = async (eventId: number) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  const organizerResult = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: organizerResult.rows[0],
  };
};

const updateEventIntoDB = async (
  eventId: number,
  payload: IUpdateEventPayload,
  organizerId: number,
) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const existingEvent = eventResult.rows[0];
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  const updates: string[] = [];
  const values: unknown[] = [];

  if (payload.title !== undefined) {
    if (typeof payload.title !== "string" || !payload.title.trim()) {
      throw new AppError(400, "Title must be a non-empty string");
    }
    values.push(payload.title);
    updates.push(`title = $${values.length}`);
  }
  if (payload.description !== undefined) {
    if (
      typeof payload.description !== "string" ||
      !payload.description.trim()
    ) {
      throw new AppError(400, "Description must be a non-empty string");
    }
    values.push(payload.description);
    updates.push(`description = $${values.length}`);
  }
  if (payload.category !== undefined) {
    if (typeof payload.category !== "string" || !payload.category.trim()) {
      throw new AppError(400, "Category must be a non-empty string");
    }
    values.push(payload.category);
    updates.push(`category = $${values.length}`);
  }
  if (payload.location !== undefined) {
    if (typeof payload.location !== "string" || !payload.location.trim()) {
      throw new AppError(400, "Location must be a non-empty string");
    }
    values.push(payload.location);
    updates.push(`location = $${values.length}`);
  }
  if (payload.date !== undefined) {
    if (
      typeof payload.date !== "string" ||
      Number.isNaN(Date.parse(payload.date))
    ) {
      throw new AppError(400, "Invalid event date");
    }
    values.push(payload.date);
    updates.push(`date = $${values.length}`);
  }
  if (payload.price !== undefined) {
    if (typeof payload.price !== "number" || payload.price < 0) {
      throw new AppError(400, "price must be 0 or greater");
    }
    values.push(payload.price);
    updates.push(`price = $${values.length}`);
  }

  if (payload.total_seats !== undefined) {
    if (typeof payload.total_seats !== "number" || payload.total_seats <= 0) {
      throw new AppError(400, "total_seats must be greater than 0");
    }

    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId],
    );
    const sold = Number(soldResult.rows[0].sold);
    const newAvailable = payload.total_seats - sold;

    if (newAvailable < 0) {
      throw new AppError(
        400,
        "total_seats cannot be less than tickets already sold",
      );
    }

    values.push(payload.total_seats);
    updates.push(`total_seats = $${values.length}`);

    values.push(newAvailable);
    updates.push(`available_seats = $${values.length}`);
  }

  if (updates.length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  values.push(eventId);
  const query = `
    UPDATE events
    SET ${updates.join(", ")}, updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

const deleteEventFromDB = async (eventId: number, organizerId: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const bookingResult = await pool.query(
    "SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [eventId],
  );
  if (bookingResult.rowCount && bookingResult.rowCount > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query("DELETE FROM events WHERE id = $1", [eventId]);
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
