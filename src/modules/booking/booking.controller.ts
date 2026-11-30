import { RequestHandler } from "express";
import { bookingService } from "./booking.service";

const bookEvent: RequestHandler = async (req, res) => {
  try {
    const attendeeId = req.user?.id;

    const result = await bookingService.bookEvent(attendeeId, req.body);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const bookingController = {
  bookEvent,
};
