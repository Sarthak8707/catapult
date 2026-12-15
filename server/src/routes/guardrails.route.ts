import express from "express";
import { updateGuardrailController } from "../controllers/guardrails.controller";

const router = express.Router();


// Update a Guardrail

router.put("/:id", updateGuardrailController);

// Delete a Guardrail

router.delete("/:id", () => {});

export {router as guardrailRouter}