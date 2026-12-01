import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.router";
import globalErrorHandler from "./middleware/globalErrorHandler";

const app = express();

app.use(cors({ origin: "http://localhost:3000/" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome to eventHive!");
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  ((error.statusCode = 404), next(error));
});

app.use(globalErrorHandler);

export default app;
