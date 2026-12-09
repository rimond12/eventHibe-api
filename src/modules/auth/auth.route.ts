import { Router, type NextFunction, type Request, type Response } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.createAuthUser);
router.post("/login", authController.loginAuthUser);

export const authRoute = router;
