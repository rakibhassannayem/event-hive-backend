import { RequestHandler } from "express";
import { bookingService } from "./booking.service";

const bookEvent: RequestHandler = async (req, res, next) => {
  try {
    const attendeeId = req.user?.id;

    const result = await bookingService.bookEvent(attendeeId, req.body);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const result = await bookingService.getUserBookings(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.id;

    const result = await bookingService.cancelBooking(id, userId);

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
  bookEvent,
  getUserBookings,
  cancelBooking,
};
