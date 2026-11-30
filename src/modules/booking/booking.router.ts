import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("attendee", "organizer"),
  bookingController.bookEvent,
);

bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getUserBookings,
);

bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);

export default bookingRouter;
