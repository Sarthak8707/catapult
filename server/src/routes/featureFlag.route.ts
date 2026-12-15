import express from "express";
import { changeFlag, createGuardrailController, deleteFlagController, getFlagGuardrailsController, getFlagInfoController, getFlagSummaryController } from "../controllers/featureFlag.controller";
import { validate } from "../middlewares/validate.middleware";
import { createNewFlagSchema, updateFlagSchema } from "../schema/flags.schema";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = express.Router();


// Get info about a specific flag

router.get("/:id", getFlagInfoController)

// Get flag summary

router.get("/:id/summary", getFlagSummaryController)

// Get guardrails of a flag

router.get("/:id/guardrails", getFlagGuardrailsController);

// Create Guardrail of a flag

router.post("/:id/guardrails", createGuardrailController);

// Update a flag

router.put("/:id", changeFlag)

// Delete a flag

router.delete("/:id", deleteFlagController)


export {router as flagRouter} ;