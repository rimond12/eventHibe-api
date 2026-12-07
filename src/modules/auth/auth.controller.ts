import { type NextFunction, type Request, type Response } from "express";
import { authService } from "./auth.service";

const createAuthUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.createAuthUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const loginAuthUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
    try {
    const result = await authService.loginAuthUserIntoDB(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error: any) {
    next(error);
  }
};

export const authController = {
  createAuthUser,
  loginAuthUser,
};
