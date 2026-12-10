import express, {
  type Application,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import { errorMiddleware } from './middleware/error.middleware';
import auth from "./middleware/auth.middleware";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
const app: Application = express();



app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));


app.get("/", (req: Request, res: Response) => {
  // res.send("This is root route!");
  res.status(200).json({
    success: true,
    message: "This is root route",
  });
});


app.get("/test",auth("attendee", "organizer"), (req: Request, res: Response) => {
  // res.send("This is root route!");
  res.status(200).json({
    success: true,
    message: "This is auth middleware test route",
  });
});




app.use("/api/v1/auth", authRoute)

app.use("/api/v1/events", eventRoute)

app.use("/api/v1/bookings", bookingRoute);





app.use(errorMiddleware)

export default app;
