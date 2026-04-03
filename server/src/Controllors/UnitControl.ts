// Controllors/UnitControl.ts
import { Request, Response } from "express";
import { Unit } from "../models/Unit";

export const createUnit = async (req: Request, res: Response) => {
    try {
        const { distributorId, name, retailerIds } = req.body;
        if (!distributorId || !name) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }
        const unit = await Unit.create({ distributorId, name, retailerIds });
        res.status(201).json({ success: true, data: unit });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getUnits = async (req: Request, res: Response) => {
    try {
        const { distributorId } = req.query;
        if (!distributorId) {
            return res.status(400).json({ success: false, message: "distributorId is required" });
        }
        const units = await Unit.find({ distributorId }).populate("retailerIds");
        res.status(200).json({ success: true, data: units });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updateUnit = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, retailerIds } = req.body;
        const unit = await Unit.findByIdAndUpdate(
            id,
            { name, retailerIds },
            { new: true }
        );
        if (!unit) return res.status(404).json({ success: false, message: "Unit not found" });
        res.status(200).json({ success: true, data: unit });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const deleteUnit = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const unit = await Unit.findByIdAndDelete(id);
        if (!unit) return res.status(404).json({ success: false, message: "Unit not found" });
        res.status(200).json({ success: true, message: "Unit deleted" });
    } catch (err: any) {
        res.status(500).json({ success: false, message: err.message });
    }
};
