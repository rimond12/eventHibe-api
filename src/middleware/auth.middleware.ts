import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";

const auth = (...roles: Array<"attendee" | "organizer">) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    console.log(roles);

    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Unauthorize Access");
    }

    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    if (!token) {
      throw new AppError(401, "Unauthorize Access");
    }

    let decode: JwtPayload;
    try {
      decode = jwt.verify(token, config.jwt_secret) as JwtPayload;
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (roles.length && !roles.includes(decode.role)) {
      throw new AppError(403, "Forbidden");
    }

    req.user = { id: decode.id, role: decode.role };

    next();
  };
};

export default auth;
