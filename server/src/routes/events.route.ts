import express from "express";
import { reportEventsController } from "../controllers/events.controller";

const router = express.Router();


// Stream events

router.put("/", reportEventsController);




export { router as eventsRouter }