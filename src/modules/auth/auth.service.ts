import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { ISignupPayload } from "./auth.interface";
import bcrypt from "bcryptjs";

const createAuthUserIntoDB = async (payload: ISignupPayload) => {
  const { name, email, password, role = "attendee" } = payload;
  //   console.log(password);


  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    throw new AppError(400, "Name, email and password must be valid strings");
  }

  if (role !== "attendee" && role !== "organizer") {
    throw new AppError(400, "Role must be either attendee or organizer");
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }
  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [name, email, hashPassword, role],
  );
  //   console.log(result);
  delete result.rows[0].password;
  return result;
};

export const authService = {
  createAuthUserIntoDB,
};
