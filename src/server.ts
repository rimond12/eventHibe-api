import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const port = config.port;

const main = async () => {
  await initDB();
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
};
main();