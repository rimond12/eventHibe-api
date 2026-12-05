import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import { errorMiddleware } from './middleware/error.middleware';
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

app.use("/api/v1/auth", authRoute)





app.use(errorMiddleware)

export default app;
