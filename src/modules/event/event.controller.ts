import { RequestHandler } from "express";
import { eventService } from "./event.service";

const createEvent: RequestHandler = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      organizer_id: req.user?.id,
    };

    const result = await eventService.createEvent(payload);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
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

const getAllEvents: RequestHandler = async (req, res) => {
  try {
    const result = await eventService.getAllEvents();

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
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

const getSingleEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.getSingleEvent(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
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

const updateEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.updateEvent(id, req.body);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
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

const deleteEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.deleteEvent(id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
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

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
