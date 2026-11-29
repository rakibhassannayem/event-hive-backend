import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.createEvent,
);

eventRouter.get(
  "/",
  authMiddleware.verifyToken,
  eventController.getAllEvents,
);

eventRouter.get("/:id", eventController.getSingleEvent);

export default eventRouter;
