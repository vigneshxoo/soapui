// Controllors/ScheduleControl.ts
import { Request, Response } from "express";
import { Schedule } from "../models/Schedule";

export const createOrUpdateSchedule = async (req: Request, res: Response) => {
    try {
        const { distributorId, unitId, date, salesEmployeeId, deliveryEmployeeId } = req.body;
        if (!distributorId || !unitId || !date) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        // Use findOneAndUpdate with upsert to handle both create and update
        const schedule = await Schedule.findOneAndUpdate(
            { unitId, date },
            { distributorId, salesEmployeeId, deliveryEmployeeId },
            { new: true, upsert: true }
        );

        res.status(200).json({ success: true, data: schedule });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getSchedulesByDate = async (req: Request, res: Response) => {
    try {
        const { distributorId, date } = req.query;
        if (!distributorId || !date) {
            return res.status(400).json({ success: false, message: "distributorId and date are required" });
        }
        const schedules = await Schedule.find({ distributorId, date })
            .populate("unitId")
            .populate("salesEmployeeId")
            .populate("deliveryEmployeeId");
        res.status(200).json({ success: true, data: schedules });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const deleteSchedule = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const schedule = await Schedule.findByIdAndDelete(id);
        if (!schedule) return res.status(404).json({ success: false, message: "Schedule not found" });
        res.status(200).json({ success: true, message: "Schedule deleted" });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
