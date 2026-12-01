import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import config from "./config/env";
import { initDB } from "./config/db";
const app: Application = express();
const port = config.port;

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

const main = async () => {
  await initDB();
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
};
main();
