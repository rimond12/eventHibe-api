import type { NextFunction, Request, Response } from "express";
import AppError from "../../utils/AppError";
import { bookingService } from "./booking.service";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user?.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user.id,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user?.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const result = await bookingService.getUserBookingsFromDB(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user?.id) {
      throw new AppError(401, "Unauthorized access");
    }

    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking id");
    }

    const result = await bookingService.cancelBookingInDB(
      bookingId,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
