import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/AppError";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.id) {
      throw new AppError(401, "Unauthorized access");
    }
    const result = await eventService.createEventIntoDB(req.body, req.user?.id);
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
};
