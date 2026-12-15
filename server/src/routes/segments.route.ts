import express from "express";
import { getSegmentController, updateSegmentController } from "../controllers/segments.controller";

const router = express.Router();


// Get info about a segment

router.get("/:id", getSegmentController);

// Update a segment

router.put("/:id", updateSegmentController);

// Delete a segment

router.delete("/:id", () => {});

export { router as segmentsRouter }