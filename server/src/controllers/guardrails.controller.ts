import { NextFunction, Request, Response } from "express";
import { createGuardrailsService, updateGaurdrailsService } from "../services/guardrails.service";



export const updateGuardrailController = async (req: Request, res: Response, next: NextFunction) => {

    try{
        const guardrail = req.body.guardrail;

        const data = await updateGaurdrailsService(guardrail);
        res.status(200).json(data);
    }
    catch(err){
        console.log(err);
        next(err);
    }
}