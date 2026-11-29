import { Router } from "express";
import { eventController } from "./event.controller";

const eventRouter = Router();

eventRouter.post("/", eventController.createEvent);

eventRouter.get("/", eventController.getAllEvents);

eventRouter.get("/:id", eventController.getSingleEvent);

export default eventRouter;
