import app from "./app";
import { pool } from "./config/db";
import config from "./config/env";
import { initDb } from "./config/initDb";

const startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log("Database successfully connected on: ", time.rows[0].now);

    await initDb();

    app.listen(config.port, () => {
      console.log(`Server is listening on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to connect server!", error);
  }
};

startServer();
