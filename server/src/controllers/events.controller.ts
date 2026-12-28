import { NextFunction, Request, Response } from "express";
import { reportEventsService } from "../services/events.service";

export const reportEventsController = async (req: Request, res: Response, next: NextFunction) => {

    try{
        const {eventData} = req.body;
        console.log("eventData", eventData)
        await reportEventsService(eventData);
        res.status(200).json("msg: done");
    }
    catch(err){
        next(err);
    }
    
}