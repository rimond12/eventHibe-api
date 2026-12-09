import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { ICreateEventPayload } from "./event.interface";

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

export const eventService = {
  createEventIntoDB,
};
