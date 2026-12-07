import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";
import bcrypt from "bcryptjs";
import config from "../../config/env";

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

const loginAuthUserIntoDB = async (payload: ILoginPayload) => {
  const { email, password } = payload;
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email],
  );
  // console.log((await user).rows[0]);

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const dbUser = user.rows[0];

  const jwtPayload = {
    id: dbUser.id,
    role: dbUser.role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as NonNullable<
      jwt.SignOptions["expiresIn"]
    >,
  });

  delete user.rows[0].password;

  return {
    token,
    user: {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    },
  };
};

export const authService = {
  createAuthUserIntoDB,
  loginAuthUserIntoDB,
};
