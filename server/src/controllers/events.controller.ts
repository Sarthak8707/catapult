import { NextFunction, Request, Response } from "express";
import { reportEventsService } from "../services/events.service";

export const reportEventsController = async (req: Request, res: Response, next: NextFunction) => {

    try{
        const {eventData} = req.body;
    }
    catch(err){
        next(err);
    }
    
}